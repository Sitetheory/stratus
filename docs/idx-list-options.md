<!-- markdownlint-configure-file
{
  "MD043": {
    "headings": [
      "# IDX List Options",
      "## Equal-Length Source Arrays And Release Packet"
    ]
  }
}
-->

# IDX List Options

Owner: Sitetheory 1.9 Bugs workspace. Branch `fix/idx-module-options`, target
`master`. Source-only patch: new modules can supply JSON null for carousel
options. Validate a plain object before assigning defaults, preserving
configured options. The existing five-column CSS also requires five in numeric
and word count mapping so eager image loading uses the correct count.

Validation: `npm test`; `npm run test:idx-list-options` executes the real
initialization statements for absent/invalid/null/scalar/array/object settings,
configured autoplay/counter/delay, and numeric/word inputs 1–5.

Integration, package publication and production deployment are separate gates.
The companion CMS correction uses the existing numeric attribute and sends an
empty object, repairing the reported three-column/carousel behavior with IDX
0.28.13 already installed. This Stratus defense applies to all callers after a
reviewed patch publication and consuming lockfile update. Do not edit installed
package sources as the authoritative fix.

## Equal-Length Source Arrays And Release Packet

The PropertyFilter source selector synchronizes `[0]` / `[2]` correctly, but
Core `patch()` recursively tested primitive array entries as objects. For
equal-size arrays of numbers/booleans/null/empty strings it returned no
difference; `ModelBase.changed` stayed false and the save payload was empty.
Compare unequal primitives directly and keep the existing recursive/ignored-key
behavior for objects. This is a shared model fix, not an IDX input workaround.

`node scripts/check-model-array-changes.js` reproduced `[0] -> [2]` as not dirty
before the fix. It now covers the real ModelBase dirty flag and complete-array
save payload for numeric/boolean/null/string/object/nested arrays, in-place
replacement, reordering, clearing and exact revert; ignored nested fields stay
clean. Existing IDX variable-sync and complete `npm test` pass. No initial
hydration change.

Prepared versions: `@stratusjs/core@0.10.1`, then `@stratusjs/idx@0.28.14`
(explicit Core dependency `^0.10.1`). Root local-package lock metadata matches.
After reviewed integration and explicit publication approval, build/test the
exact merge revision and pack both packages; publish Core first, then IDX.
Verify registry integrity before updating both Sitetheory package manifests,
root lockfile and browser-served packages in CMS PR4189. Never call source merge
alone a deployed fix. CORE publication and that dependency update are required
for the source-array repair to survive a future install.

DEV-only runtime output is installed separately with exact before-images in
`/Users/chadwickmeyer/dev/recovery/idx-module/`. No package manifest/version
claim is installed on DEV for these unpublished artifacts; no production upload
or cache operation. The admin test autosaved a draft; the original SFARMLS
selection was restored and nothing was published. Preserve the authoritative
source in this repository and replace the DEV outputs with the verified registry
packages once approved publication completes.
