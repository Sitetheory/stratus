# IDX List Options

Owner: Sitetheory 1.9 Bugs workspace. Branch `fix/idx-module-options`, target `master`. Source-only patch: new modules can supply JSON null for carousel options. Validate a plain object before assigning defaults, preserving configured options. The existing five-column CSS also requires five in numeric and word count mapping so eager image loading uses the correct count.

Validation: `npm test`; `npm run test:idx-list-options` executes the real initialization statements for absent/invalid/null/scalar/array/object settings, configured autoplay/counter/delay, and numeric/word inputs 1–5.

Integration, package publication and production deployment are separate gates. The companion CMS correction uses the existing numeric attribute and sends an empty object, repairing the reported three-column/carousel behavior with IDX 0.28.13 already installed. This Stratus defense applies to all callers after a reviewed patch publication and consuming lockfile update. Do not edit installed package sources as the authoritative fix.
