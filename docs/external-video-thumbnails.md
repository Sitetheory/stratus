# External Video Thumbnail Recovery

Owner: marketing/platform workspace. Shared Stratus fix, client content records in client-custom PR8. Branch fix/external-video-thumbnails targets upstream/master. Canonical Stratus release/compass-viewport remains untouched. Isolated checkout required because that canonical branch belongs to other work.

Vimeo fallback resolves correctly in Content API bestImage. On Why article cards479463/479464, the native loader registers before dynamic background styles settle; extensionless external thumbnails subsequently retain only data-stratus-src-natural-ratio-src, resize=false, and shimmer styling with no data-src. Use that resolved source as the final fallback in native registration and LoadImage; observe later changes to that attribute. Explicit sources retain priority.

Checks: external registration regression covers extensionless URL, explicit-source priority, disabled loading and absent source. npm run compileTypeScript passed. Live browser diagnosis supplied data-src temporarily from the existing thumbnail attribute; both cards loaded their Vimeo images and gained loaded class. Reload cleared the temporary test. No production code deployment, article image replacement or cache invalidation performed.

## Server Deployment Setup

Pending: approved normal Stratus runtime build/publication through the platform release workflow. Do not copy isolated files into shared DEV or overwrite active unmerged bundles. No schema or credentials required. No manual cache purge authorized. Keep current runtime version available for rollback.

## Follow-Up Workspace Setup and Testing

Next: install matching current dependencies/build, validate on isolated or coordinated DEV with extensionless external thumbnails arriving after initial registration; also verify normal CDN backgrounds, native img, image override, changed thumbnail and disabled loading. Hand off this evidence to the exact numbered CMS release checklist (oldest affected release first; central1.9 checklist entry also required) before release readiness. Canonical1.9 checklist is dirty under another task and was not edited.

Acceptance URLs: https://hellomarket.io/Why — cards for How Can I Double My Marketing Budget and Conversion Rates and Your Website Should Be a Revenue Generating Machine show Vimeo previews when scrolled onscreen; article links and video playback remain functional. Stop/rollback if other lazy images regress. After approved integration/deployment and live acceptance, remove isolated worktree/branches; preserve canonical shared dependencies. Current status: implemented and locally checked; DEV acceptance, release handoff, review, deployment and cleanup pending.

Additional acceptance: npm run build passed. Invoked the shipped registration function with the source fallback patch temporarily in the real Why browser page, using its current runtime dependencies. Both onscreen reported cards gained loaded=true and the correct Vimeo background URLs. Reload cleared all diagnostic mutations. This is browser acceptance on the installed1.8 page, not a deployed DEV or production bundle. Coordinated DEV bundle acceptance remains pending. Release handoff: https://github.com/Sitetheory/Sitetheory/pull/4215. Source: https://github.com/Sitetheory/stratus/pull/915.

## DEV Upload — December 4

Runtime source on DEV1.8 matched upstream/master SHA25608bfbccdbbfa844e7e4c25f403b0b6d40d603fb8d6853b16d4951e26ff4bbdcb before upload. Uploaded only runtime/src/stratus.ts, stratus.js, stratus.js.map and stratus.min.js using the existing dev-upload workflow to sitetheory@45.33.127.84:/var/www/core/v/1/8/src/Sitetheory/CoreBundle/Resources/public/node_modules/@stratusjs/. No bootstrap, other bundles or operational cache clear. Generated runtime JS SHA256c8120057de92231b33f7d88d46ae11da3f45ea09a5f30848584c0af338deef15; minified SHA256c1959fc169ade4de1ad83ef592eb8838e1b71c845897523f682c8d9438e7d5d6. Both remote hashes match local build.

Focused tests passed: external-thumbnail registration (including late source), editor-native-images, carousel-images and bundle-order. External-thumbnail test is included in npm test. DEV browser URL: https://site-1074.chad.sitetheory.io/Why?env=dev. It redirects through adminhellomarket.chad.sitetheory.io sign-in; manual sign-in handoff requested, acceptance pending. Do not equate uploaded/checksummed assets with successful browser acceptance.

Production still requires approved runtime package publication/dependency update through the current1.8 release workflow after source integration; do not hotpatch the live site or infer npm publication/deployment authorization from DEV approval. Keep the prior runtime package version for rollback. The source change targets only runtime; no schema or customer content migration.
