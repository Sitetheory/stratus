<!-- markdownlint-configure-file
{
  "MD043": {
    "headings": [
      "# External Video Thumbnail Recovery",
      "## Server Deployment Setup",
      "## Follow-Up Workspace Setup and Testing",
      "## DEV Upload \u2014 December 4",
      "## Completed DEV Acceptance",
      "## Review Follow-Up — December 4"
    ]
  }
}
-->

# External Video Thumbnail Recovery

Owner: marketing/platform workspace. Shared Stratus fix, client content records
in client-custom PR8. Branch fix/external-video-thumbnails targets
upstream/master. Canonical Stratus release/compass-viewport remains untouched.
Isolated checkout required because that canonical branch belongs to other work.

Vimeo fallback resolves correctly in Content API bestImage. On Why article
cards479463/479464, the native loader registers before dynamic background styles
settle; extensionless external thumbnails subsequently retain only
data-stratus-src-natural-ratio-src, resize=false, and shimmer styling with no
data-src. Use that resolved source as the final fallback in native registration
and LoadImage; observe later changes to that attribute. Explicit sources retain
priority.

Checks: external registration regression covers extensionless URL,
explicit-source priority, disabled loading and absent source. npm run
compileTypeScript passed. Live browser diagnosis supplied data-src temporarily
from the existing thumbnail attribute; both cards loaded their Vimeo images and
gained loaded class. Reload cleared the temporary test. No production code
deployment, article image replacement or cache invalidation performed.

## Server Deployment Setup

Pending: approved normal Stratus runtime build/publication through the platform
release workflow. Do not copy isolated files into shared DEV or overwrite active
unmerged bundles. No schema or credentials required. No manual cache purge
authorized. Keep current runtime version available for rollback.

## Follow-Up Workspace Setup and Testing

Next: install matching current dependencies/build, validate on isolated or
coordinated DEV with extensionless external thumbnails arriving after initial
registration; also verify normal CDN backgrounds, native img, image override,
changed thumbnail and disabled loading. Hand off this evidence to the exact
numbered CMS release checklist (oldest affected release first; central1.9
checklist entry also required) before release readiness. Canonical1.9 checklist
is dirty under another task and was not edited.

Acceptance URLs: <https://hellomarket.io/Why> — cards for How Can I Double My
Marketing Budget and Conversion Rates and Your Website Should Be a Revenue
Generating Machine show Vimeo previews when scrolled onscreen; article links and
video playback remain functional. Stop/rollback if other lazy images regress.
After approved integration/deployment and live acceptance, remove isolated
worktree/branches; preserve canonical shared dependencies. Current status:
implemented and locally checked; DEV acceptance, release handoff, review,
deployment and cleanup pending.

Additional acceptance: npm run build passed. Invoked the shipped registration
function with the source fallback patch temporarily in the real Why browser
page, using its current runtime dependencies. Both onscreen reported cards
gained loaded=true and the correct Vimeo background URLs. Reload cleared all
diagnostic mutations. This is browser acceptance on the installed1.8 page, not a
deployed DEV or production bundle. Coordinated DEV bundle acceptance remains
pending. Release handoff: <https://github.com/Sitetheory/Sitetheory/pull/4215>.
Source: <https://github.com/Sitetheory/stratus/pull/915>.

## DEV Upload — December 4

Runtime source on DEV1.8 matched upstream/master
SHA25608bfbccdbbfa844e7e4c25f403b0b6d40d603fb8d6853b16d4951e26ff4bbdcb before
upload. Uploaded only runtime/src/stratus.ts, stratus.js, stratus.js.map and
stratus.min.js using the existing dev-upload workflow to
sitetheory@45.33.127.84:/var/www/core/v/1/8/src/Sitetheory/CoreBundle/Resources/public/node_modules/@stratusjs/.
No bootstrap, other bundles or operational cache clear. Generated runtime JS
SHA256c8120057de92231b33f7d88d46ae11da3f45ea09a5f30848584c0af338deef15; minified
SHA256c1959fc169ade4de1ad83ef592eb8838e1b71c845897523f682c8d9438e7d5d6. Both
remote hashes match local build.

Focused tests passed: external-thumbnail registration (including late source),
editor-native-images, carousel-images and bundle-order. External-thumbnail test
is included in npm test. DEV browser URL:
<https://site-1074.chad.sitetheory.io/Why?env=dev>. It redirects through
adminhellomarket.chad.sitetheory.io sign-in; manual sign-in handoff requested,
acceptance pending. Do not equate uploaded/checksummed assets with successful
browser acceptance.

Production still requires approved runtime package publication/dependency update
through the current1.8 release workflow after source integration; do not
hotpatch the live site or infer npm publication/deployment authorization from
DEV approval. Keep the prior runtime package version for rollback. The source
change targets only runtime; no schema or customer content migration.

## Completed DEV Acceptance

December4: site-1074.chad.sitetheory.io defaults to CMS1.9 despite the site's
live1.8 release; the earlier1.8 upload was not the runtime loaded by that URL.
Compared deployed1.9 runtime source to upstream/master: identical. Uploaded the
same four tested runtime files to the1.9 asset root using dev-upload, without
bootstrap changes or cache purge. Confirmed the actual imported runtime includes
the patch.

DEV URL: <https://site-1074.chad.sitetheory.io/Why?env=dev#landing-item-479463>
. Both reported article cards visibly show Vimeo previews; native images loaded
at1200px natural width. Ordinary CDN article images load too. Tested390px
viewport: document width390, both thumbnails complete. Clicked conversion-rates
article link; correct title and Vimeo810497497 player loaded. Temporary viewport
override cleared.

Because1.9 uses native images, also exercised the deployed runtime's legacy path
with temporary DOM fixtures: background div with stratus-src=true, resize=false
and only the resolved extensionless Vimeo source loaded; second div registered
before source arrival loaded after adding the source attribute. Both gained
loaded=true with correct background URLs. Removed fixture; no stored content
mutation or runtime function injection in this acceptance.

Full build, TypeScript compilation, lint, external-thumbnail (late source
included), editor-native-images, carousel-images and bundle-order checks pass.
Runtime source is unchanged since the tested build; metadata patch version0.15.7
is reserved for publication (registry latest0.15.6 when checked). Pack exact
runtime tarball after merge/build validation and publish only with explicit
approval; verify registry integrity. Then update exact runtime pins/lockfiles in
live CMS1.8 through its release PR before requesting production deployment.
Production still unfixed; deployment and cleanup pending.

Separate DEV1.9 design finding: custom site CSS85315 characters and page
CSS26704 characters match live. DEV adds header-flex-navigation markup and
native mobile crop pictures; live uses the prior header structure and full
image. Navigation overlap/cropped hero are1.9 compatibility findings, not
missing client CSS and not fixed by this runtime patch. Retain them as a
separate release follow-up; do not promote the entire DEV1.9 page/release to
repair live thumbnails.

## Review Follow-Up — December 4

Both actionable review findings were reproduced and repaired. Registration
tracks synthesized thumbnail sources separately, so a late explicit data-src,
data-stratus-src or stratus-src can replace the fallback. Source replacement
releases pending/terminal size and loading state, and stale asynchronous
callbacks cannot overwrite the new image or clear its pending state. Both
prefixed and unprefixed false sentinels prevent registration/loading. Changed
thumbnail fallbacks remain reloadable.

The regression now executes the real registration and LoadImage functions with
jsdom/jQuery and controlled image completion. It fails on the previous PR head
with the thumbnail still selected instead of the late explicit URL. Fixed tests
cover already-loaded and pending fallbacks, stale completion after replacement,
changed thumbnails, explicit-source priority and both disable spellings. Full
npm test passes, including build, all image/IDX/editor regressions and lint;
final TypeScript/compression and the focused regression are repeated after the
last source adjustment.

DEV1.8 and1.9 source before replacement matched this task's previous head
(SHA2565036c208707768de780ae3665911a68f98a63a131f0362f2025762b0c170fd65).
Only the same four runtime files are updated; no bootstrap or other unmerged
shared assets are replaced and no operational cache purge is run. Existing
SSH access was refreshed with the authorized dev-update-firewall helper.

On the actual DEV1.9 imported runtime, real Vimeo background fixtures loaded
with both attribute spellings; late explicit replacements switched to the other
Vimeo image; both false fixtures remained untouched. Reload removed all
fixtures. Both reported native cards still showed1200px previews at390px width
with opacity1 and no horizontal overflow. A coreVersion1.8 query still selected
DEV1.9 assets, so do not claim that URL proves full1.8-template acceptance.
The same runtime asset is staged on DEV1.8; live1.8 delivery remains pending.

The reserved unpublished0.15.7 artifact is regenerated from the final build.
Its current integrity and source hash are authoritative in
runtime-0.15.7-artifact.json; earlier artifact hashes are superseded. The central
CMS1.9 checklist in PR4215 contains exact publication, root/browser dependency,
retained artifact, installation, deployment and two-site activation steps, with
unpublished package/current0.15.6 CMS pins explicitly recorded as blockers.
No production deployment/publication/activation has occurred. Keep the task
worktree and artifact until integration, approved rollout and live acceptance;
then verify and perform scoped cleanup.
