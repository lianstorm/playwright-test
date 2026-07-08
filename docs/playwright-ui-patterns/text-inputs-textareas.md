# Text inputs / textareas / comment fields

## Plain `.fill()` is sufficient

Unlike the searchable combobox (which needs real keystrokes via
`pressSequentially` to trigger its filter — see
[searchable-combobox.md](searchable-combobox.md)), plain text fields like
the Comment textarea have no type-ahead behavior to trigger. `.fill()` is
reliable and faster:

```js
await page.locator('#body_x_tabc_identity_prxidentity_x_txtComment').fill('some text');
```

## XSS / HTML-injection smoke-check pattern

Cheap way to catch unescaped rendering of user input without a full
security review: register a `dialog` listener before filling
script/quote-heavy content, then assert no dialog fired after save.

```js
let dialogFired = false;
page.on('dialog', () => { dialogFired = true; });

const comment = '<script>alert(1)</script> & "quoted" \'text\'';
await page.locator('#...txtComment').fill(comment);
await page.getByRole('button', { name: 'Save' }).click();

await expect(page).toHaveURL(CREATED_URL_RE); // save still succeeds
expect(dialogFired).toBe(false);              // and nothing executed
```

This doesn't prove the value is stored/escaped correctly on the backend —
only that it doesn't execute client-side. If verifying stored/escaped
output matters for a given field, additionally read the value back on the
resulting detail page and assert it matches the literal input string.
