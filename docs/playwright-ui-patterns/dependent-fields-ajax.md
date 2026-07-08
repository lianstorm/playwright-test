# AJAX-linked / derived fields

This app's forms are legacy WebForms-style (postback-driven IDs like
`body_x_tabc_identity_prxidentity_x_...`). Selecting a value in one field
frequently fires an async update that changes *other* fields on the same
form — repopulating an option list, or auto-filling and disabling a
dependent field.

Observed example: selecting **Organization** on the "Create Purchase
Requisition" page changed the **Cost Center** option list and auto-populated
**Legal Company** (e.g. Manama → "Clarity Technologies"), then left Legal
Company `disabled`.

## Symptom: interacting with a dependent field right after the trigger field is flaky

Selecting Organization then immediately trying to select a Cost Center
option intermittently failed — the option list hadn't finished
repopulating yet.

## Symptom: `page.waitForLoadState('networkidle')` doesn't help — and hides the real problem

```js
await page.waitForLoadState('networkidle').catch(() => {}); // looks safe, isn't
```

On this app, `networkidle` **never resolves** — some persistent connection
(long-poll or websocket) keeps the network non-idle indefinitely. Wrapping
the call in `.catch(() => {})` means it silently times out and returns
immediately, i.e. **no wait actually happens**. This is worse than no code
at all because it looks like a fix while doing nothing.

**Fix used here:** a short fixed pause after any selection known to trigger
a dependent-field update:

```js
await page.getByRole('option', { name: optionText }).click();
await page.waitForTimeout(1000); // fixed settle wait — networkidle won't fire on this app
```

Prefer waiting on a concrete signal over a fixed sleep when one is
available (e.g. asserting the dependent field's value actually changed, or
a loading spinner disappearing) — a blind timeout was used here only
because no such signal was identified yet on this page. If a reliable
signal is found on a future page, document it here and prefer it.

## Read-only derived fields — don't try to set them

If a field auto-populates and renders `disabled` after another field is
selected, treat it as **read-only output**, not an input:

- Don't `.click()` / `.fill()` it — it will fail or no-op.
- Assert its resulting text instead, e.g.
  `await expect(page.locator('#...ddlLegacyCompany...')).toHaveText('Clarity Technologies')`.
