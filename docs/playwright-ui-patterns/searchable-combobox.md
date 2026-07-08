# Searchable combobox / dropdown

## What it looks like in the DOM

An `<input role="combobox">` nested inside a clickable wrapper `<div>`, paired
with a listbox of `role="option"` items that only render into the DOM after
the input is clicked/focused (not present on initial page load).

Example from the "Create Purchase Requisition" page:
```html
<input role="combobox" id="body_x_tabc_identity_prxidentity_x_selOrg_search" ... />
```
Options render as `role="option"` and are queried with
`page.getByRole('option', { name: '...' })`.

## Symptom: clicking + scrolling to an option in a long list is flaky

The Organization field has ~20 unfiltered options. Clicking the combobox and
calling `page.getByRole('option', { name }).click()` directly against the
full list intermittently timed out (30s) waiting for the option — the widget
renders/virtualizes the list lazily and scrolling to a specific option isn't
reliable.

**Fix:** type into the field to filter the list down before selecting. This
is both faster and closer to real user behavior than scrolling:

```js
async function selectDropdownOption(page, inputSelector, optionText, filterText = optionText) {
  const input = page.locator(inputSelector);
  await input.click();
  await input.pressSequentially(filterText, { delay: 30 });
  await page.getByRole('option', { name: optionText }).click();
}
```

## Symptom: typing the full label fails when it contains punctuation

Cost Center options are formatted like `"1013 - IT"`. Typing that exact
string (including the ` - ` separator) into the filter left the input empty
and the option never appeared — the widget's filter logic didn't handle the
dash/spacing cleanly.

**Fix:** filter using a short, unique substring (an ID/code prefix) instead
of the full display label. Keep the full label only for the final exact
`getByRole('option', { name: exactLabel })` match:

```js
await selectDropdownOption(
  page,
  '#body_x_tabc_identity_prxidentity_x_selCCE_search',
  '1013 - IT',   // exact option to click
  '1013'         // what to type to filter — short, unambiguous, no punctuation
);
```

General rule: prefer filtering by a numeric code, ID, or the first word over
a full punctuated label.

## Symptom: selecting one combobox silently breaks the next interaction

Selecting Organization triggers an AJAX postback that repopulates *other*
fields (Cost Center's option list, Legal Company's derived value). If the
next action runs immediately after clicking an option, it can race the
update. See [dependent-fields-ajax.md](dependent-fields-ajax.md) for the fix
(a short settle wait is baked into `selectDropdownOption` above).
