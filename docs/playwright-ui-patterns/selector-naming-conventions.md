# Field ID conventions

## WebForms-style ID scheme

Field IDs follow a consistent pattern across this app:

```
body_x_<tab>_<section>_x_<field>[_search]
```

Example (Create Purchase Requisition page, `identity` section):
```
body_x_tabc_identity_prxidentity_x_selOrg_search
body_x_tabc_identity_prxidentity_x_selCCE_search
body_x_tabc_identity_prxidentity_x_ddlType_search
body_x_tabc_identity_prxidentity_x_txtComment
```

Practical implications:
- Sibling fields within one form section share the same `<tab>_<section>`
  prefix — once one field's ID is known, related fields can usually be
  found/guessed by varying only the final `<field>` segment.
- Searchable comboboxes end in `_search` (the visible filter input);
  disabled/read-only derived fields typically omit it.
- These IDs are stable enough to select on directly, but treat them as
  implementation details tied to this specific form layout — re-verify
  against the live page (or a snapshot) when moving to a new page/module
  rather than assuming the same field name maps to the same ID suffix.

## Prefer role + accessible name for buttons

Buttons are more reliably targeted by role and visible text than by ID —
IDs like `proxyActionBar_x__cmdSave` are opaque and coupled to internal
component structure, while the accessible name is stable and
user-facing:

```js
page.getByRole('button', { name: 'Save' })
page.getByRole('button', { name: 'Sign in' })
```

Reserve ID selectors for inputs/comboboxes where there's no unique
accessible name to key off, or where several controls share a label.
