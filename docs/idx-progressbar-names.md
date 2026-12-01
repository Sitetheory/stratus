# IDX Loading Progress Names

Owner: Scott Hayes SEO workspace. Source checkout: `~/Sites/TASKS/stratus-scott-accessibility`, branch `fix/idx-progressbar-names`; upstream target `master`. Canonical `~/Sites/stratus` is occupied by `release/compass-viewport` and remains untouched. Cleanup follows integration, dependency release, and downstream acceptance.

Lighthouse reported `aria-progressbar-name` on the initial property list loader. Both initial and refresh loaders in default, carousel and map templates lacked accessible names. Add `aria-label="Loading Properties"` to those six controls; keep all visibility and loading behavior unchanged. Generated minified templates are ignored build outputs, regenerated using the repository's html-minifier options.

## Validation

All six controls have nonempty accessible names in source and minified output. Existing `check-idx-details-template.js`, `check-idx-property-filter.js`, and `check-idx-variable-sync.js` pass with dependencies from canonical Stratus (`NODE_PATH=/Users/chadwickmeyer/Sites/stratus/node_modules`). Initial runs without that dependency path failed to resolve TypeScript; reruns passed. `git diff --check` passes. No JavaScript or stylesheet changed.

## Release Handoff

No SQL, configuration, migration, credentials, or cache operation required. After source review/merge, the package release owner must build and publish an approved new `@stratusjs/idx` patch version through the existing release process; publication is not authorized by this source PR. CMS v1.9 then updates its lockfile/pin and verifies the actual installed/minified templates before shared DEV upload. Do not edit installed node_modules or overwrite shared bundles to bypass publication.

CMS companion: `docs/development/bugs/scott-site-hotfixes.md` and `docs/dev-release-requirements/v1.9-release-requirements.md` in Sitetheory PR4177. Production remains deferred until the user finishes the bug batch and approves the hotfix.

Acceptance: audit `https://site-1623.chad.sitetheory.io/?mode=preview` with a cold/slow IDX request, then the live home page after approved deployment. Initial and subsequent search progressbars must announce Loading Properties; list, map and carousel rendering must remain unchanged. No operational cache purge authorized. Stop/roll back the dependency pin if loading or layouts regress. Keep receipt in these ledgers; no recovery archive needed for source-only edits.

Status: source implementation and focused validation complete; upstream review/merge, package publication, CMS consumption, DEV/live acceptance and checkout cleanup pending.
