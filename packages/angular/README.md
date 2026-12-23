# @stratusjs/angular


## Frameworks & Libraries

##### Dependent

* TODO

##### Recommended

* AMD, CJS, System.js, or equivalent loader


## Usage

#### Installation

TODO

# License

All information contained herein is, and remains the property of Sitetheory and its suppliers, if any. The intellectual and technical concepts contained herein are proprietary to Sitetheory and its suppliers and may be covered by U.S. and Foreign Patents, patents in process, and are protected by trade secret or copyright law.  Dissemination of this information or reproduction of this material is strictly forbidden unless prior written permission is obtained from Sitetheory.


## Selected Media Action Stacking Regression

From a full Stratus checkout, run `npm ci --ignore-scripts`, `npm run
compileCSS`, then `npm run dev:media-selector-fixture`. Open
`http://127.0.0.1:4194/`. The fixture bootstraps the actual Angular
media-selector component/template and CDK with an in-memory host adapter. It
loads only package CSS plus neutral fixture layout; no Sitetheory
styles/API/data. Info/copy/download/remove destinations are instrumented,
not connected to accounts, clipboard or files.

Hover a thumbnail and activate all four actions with the library
closed/open; the output counter must advance once per activation.
Popup-below simulates a host placing it over neighboring content; uncheck it
to test the native above placement. Keyboard Enter must work and actual CDK
dragging must reorder the two fixture items. `/before` uses the known
failing SCSS at `740e3a02` (override via `MEDIA_SELECTOR_BASELINE_REF`);
with the library open it covers the copy action. The patched route must
retain each action's hit target while mouse-down is held.

Click Library Control, then hover a selected image: retained library focus
must not cover the selected popup. Reverse keyboard focus/pointer hover as
well. Component layers are normal1, focus2, hover3, independent of DOM order.

Release candidate: `@stratusjs/angular@0.13.19`. Whole-container active
opacity is removed and selector/library hosts bound popup layers locally. No
new handlers, model/save changes or application-specific selectors. Full
Stratus npm test passes. Sitetheory must install the reviewed package,
refresh its retained browser assets, and verify real admin/live-edit dialogs
before removing its compatibility guard. Publication requires separate
maintainer authorization after upstream integration.
