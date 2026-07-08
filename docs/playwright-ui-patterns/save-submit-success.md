# Save / submit buttons

## Symptom: no reliable success toast to assert against

This app doesn't surface a consistently-present, locale-stable success
notification after a save. Asserting on toast text is fragile (timing,
localization, auto-dismiss).

## Fix: assert the URL transition instead

On create, the URL starts on a `?Create`-style query-string route. A
successful save navigates to a resource URL with a generated ID segment:

```js
const CREATED_URL_RE =
  /^https:\/\/academy02-emea\.ivalua\.app\/buyer\/academy-emea\/sandbox96\/ju2kh\/page\.aspx\/en\/ord\/basket_manage\/.*/;

await page.getByRole('button', { name: 'Save' }).click();
await expect(page).toHaveURL(CREATED_URL_RE);
```

This pattern generalizes: for any create/edit form in this app, look for
the `?Create` (or similar) query-string marker on the pre-save URL and the
generated-ID path segment on the post-save URL, and assert the transition
rather than searching for a message.

Corollary: to assert a *failed* save, assert the URL stayed on the
pre-save pattern — see
[form-validation-messages.md](form-validation-messages.md).
