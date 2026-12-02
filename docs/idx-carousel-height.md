<!-- markdownlint-configure-file
{
  "MD043": {
    "headings": ["# IDX Carousel Height"]
  }
}
-->

# IDX Carousel Height

Owner: 1.9 Bugs workspace. Branch `fix/idx-carousel-height`, target `master`.
Follow-up after merged Stratus912 and CMS4189. Both original fixes are integrated.

The carousel stylesheet independently set `min-height: 80vh`, reserving most of
any viewport even when a module slide was shorter. Remove that one declaration
from `list.carousel.component.less`; ordinary list loading height is unchanged.
Do not add module-specific CSS or modify customer layout settings.

Prepared patch: `@stratusjs/idx@0.28.15`. Publication requires explicit human
authorization after reviewed integration. CMS must consume the published exact
version in root/public manifests and lockfile, refresh both package copies and
verify registry integrity. Source merge alone does not complete delivery.

Validation and DEV measurements are recorded in the CMS IDX module ledger and
private `/Users/chadwickmeyer/dev/recovery/idx-module/receipt.json`. No production
or cache operation authorized. Retain scoped DEV before-images until coherent
release acceptance; remove rebuildable local build/download stages afterward.
