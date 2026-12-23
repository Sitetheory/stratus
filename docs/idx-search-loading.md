<!-- markdownlint-configure-file
{"MD043":{"headings":["# IDX Search Loading"]}}
-->

# IDX Search Loading

Owner: 1.9 Bugs workspace. Branch fix/idx-filter-loading, target master.
Isolated checkout /Users/chadwickmeyer/Sites/TASKS/stratus-idx-filter-loading
because canonical Stratus and the accessibility checkout have concurrent owners.

Search templates previously lost ng-cloak during Angular compilation, before
the asynchronously requested IDX CSS arrived. This exposed unstyled advanced
filters. All four built-in templates now use the standard ng-show readiness
flag; their existing scope and filter behavior remain unchanged. The controller
reveals them only when CssLoader resolves and schedules Angular's digest. Failed
CSS remains hidden and logs the error; late resolution after destruction is ignored.

Prepared patch: @stratusjs/idx0.28.16. Full tests/build/lint and delayed-stylesheet
DOM regression precede review. Human merge and explicit publication authorization
are required before publishing the exact tarball. The CMS1.9 companion must pin
and verify the published immutable package in both root/public manifests and lockfile.
No production deployment or operational cache changes authorized. DEV evidence and
scoped before-images belong to the CMS ledger/private receipt; remove rebuildable
staging after delivery and retain rollback files through full-release acceptance.

DEV acceptance passed on site430 /property/San-Francisco: while its IDX stylesheet
response was held, the actual Chrome root had styled=false, ng-hide and computed
display:none. Releasing it produced styled=true/display:block. More Filters and
Less Filters opened/closed normally, with no captured console errors. Browser
interception/blocking was cleared afterward. All53 deployed IDX source files and
all15 replaced files matched upstream/the published0.28.15 package before upload;
all15 overlay hashes verified afterward. No conflicting shared DEV work replaced.
Full npm test/build/lint and four normal/minified template gate checks passed.
Stratus PR914 targets master; CMS1.9 companion remains draft until publication.
