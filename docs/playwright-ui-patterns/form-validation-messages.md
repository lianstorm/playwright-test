# Required-field validation

## Symptom: the same error message appears twice, breaking strict-mode locators

Submitting with a required field empty (e.g. Organization) renders the
error in **two places at once**:

1. A dismissible page-level banner near the top of the form.
2. An inline message directly under the offending field.

Both contain the identical text (e.g. `"Organization must have a value"`),
so `page.getByText('Organization must have a value')` matches two elements
and Playwright's strict mode throws.

**Fix:** scope with `.first()`:

```js
await expect(page.getByText('Organization must have a value').first()).toBeVisible();
```

If a test later needs to distinguish the banner from the inline message
specifically (e.g. to check the inline one is anchored to the right field),
scope to the field's wrapper container instead of relying on `.first()`.

## Asserting a blocked submit

Don't rely solely on the (possibly locale-translated) error text to prove a
submit was blocked — also assert the page did **not** navigate away from
the create/edit route:

```js
await page.getByRole('button', { name: 'Save' }).click();
await expect(page.getByText('... must have a value').first()).toBeVisible();
await expect(page).toHaveURL(/\?Create$/); // still on the create route
```

See [save-submit-success.md](save-submit-success.md) for the corresponding
success-path assertion.
