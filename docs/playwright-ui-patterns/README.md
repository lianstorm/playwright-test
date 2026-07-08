# Playwright UI Pattern Library

Reusable fixes for flaky/incorrect Playwright interactions against this app's UI
components. Every entry here was learned by hitting a real failure against the
live sandbox and fixing it — not theoretical advice.

**Why this exists:** the app's pages are built from a small set of recurring
UI components (searchable comboboxes, SSO login, AJAX-linked fields, etc). A
fix discovered on one page (e.g. the "Create Purchase Requisition" form)
applies to every other page that reuses the same component. Consulting this
library before writing a new spec should mean fewer trial-and-error iterations.

## How to use this

**Before writing tests for a new page/module:** skim the file for each UI
component the target page uses (comboboxes, forms, file uploads, grids, etc).
Apply the documented pattern instead of the naive Playwright approach.

**After fixing a new flakiness/correctness issue:** add it to the relevant
file below (or create a new file for a component type not yet covered),
using the same `Symptom` / `Fix` format. Keep entries concrete — cite the
actual selector, error, or behavior observed, not a generic tip.

## Components covered so far

| File | Component | Covers |
|---|---|---|
| [searchable-combobox.md](searchable-combobox.md) | Searchable dropdown / combobox | Filtering instead of scroll-click, punctuation-in-label pitfalls |
| [sso-authentication.md](sso-authentication.md) | Login / SSO | Login flow, session reuse across tests |
| [dependent-fields-ajax.md](dependent-fields-ajax.md) | AJAX-linked / derived fields | Waiting for postback updates, read-only derived fields |
| [form-validation-messages.md](form-validation-messages.md) | Required-field validation | Banner + inline duplicate messages, asserting blocked submits |
| [save-submit-success.md](save-submit-success.md) | Save/submit buttons | Detecting success without relying on toasts |
| [text-inputs-textareas.md](text-inputs-textareas.md) | Text inputs / textareas / comments | Fill patterns, XSS smoke-check pattern |
| [selector-naming-conventions.md](selector-naming-conventions.md) | Field ID conventions | The app's WebForms-style ID scheme, prefer role over ID for buttons |

## Not yet covered

File upload widgets, grids/tables, multi-tab forms, translation dialogs,
date pickers. Add a file here the first time a script needs one of these.
