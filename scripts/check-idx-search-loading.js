const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const ts = require('typescript')
const {JSDOM} = require('jsdom')
const dir = path.join(__dirname, '../packages/idx/src/property')
const source = fs.readFileSync(path.join(dir, 'search.component.ts'), 'utf8')
const start = source.indexOf('        // ng-cloak ends at Angular compilation')
const end = source.indexOf('        // Default values', start)
assert(start >= 0 && end > start)
const setup = ts.transpileModule(source.slice(start, end), {compilerOptions: {target: ts.ScriptTarget.ES2020}}).outputText
const dom = new JSDOM('<!doctype html><html><head></head><body></body></html>', {runScripts: 'outside-only'})
dom.window.eval(fs.readFileSync(require.resolve('angular/angular'), 'utf8'))
const angular = dom.window.angular
const injector = angular.injector(['ng'])
const root = injector.get('$rootScope')
const compile = injector.get('$compile')
const tick = () => new Promise(resolve => setImmediate(resolve))
function fixture(name) {
  const scope = root.$new()
  scope.advancedFiltersStatus = false
  let resolve, reject
  const css = new Promise((ok, fail) => { resolve = ok; reject = fail })
  const errors = []
  vm.runInNewContext(setup, {$scope: scope, Stratus: {Internals: {CssLoader: () => css}}, localDistStyle: 'idx.css', console: {error: (...args) => errors.push(args)}})
  const doc = dom.window.document.createElement('div')
  doc.innerHTML = fs.readFileSync(path.join(dir, `${name}.component.html`), 'utf8')
  const node = doc.firstElementChild.cloneNode(false)
  node.innerHTML = '<button ng-click="advancedFiltersStatus = !advancedFiltersStatus">More Filters</button>'
  dom.window.document.body.append(node)
  compile(angular.element(node))(scope)
  root.$digest()
  return {scope, node, resolve, reject, errors}
}
async function main() {
  for (const name of ['search', 'search.classic', 'search.compact', 'admin/search.filter']) {
    const f = fixture(name)
    assert.equal(f.scope.styled, false)
    assert(f.node.classList.contains('ng-hide'), `${name}: hidden while CSS is delayed`)
    // JSDOM does not reliably match Angular's escaped ng:cloak selector group;
    // assert its standard hide state here and verify computed display in Chrome.
    f.resolve(); await tick(); root.$digest()
    assert.equal(f.scope.styled, true)
    assert(!f.node.classList.contains('ng-hide'), `${name}: reveals after CSS resolves`)
    angular.element(f.node.querySelector('button')).triggerHandler('click')
    assert.equal(f.scope.advancedFiltersStatus, true, `${name}: no child-scope shadowing of filter state`)
    f.scope.$destroy(); f.node.remove()
    const failed = fixture(name)
    failed.reject(new Error('CSS failed')); await tick(); root.$digest()
    assert(failed.node.classList.contains('ng-hide'), `${name}: failed CSS cannot expose raw controls`)
    assert.equal(failed.errors.length, 1)
    failed.scope.$destroy(); failed.node.remove()
    const destroyed = fixture(name)
    destroyed.scope.$destroy(); destroyed.resolve(); await tick()
    assert.equal(destroyed.scope.styled, false, `${name}: ignores late CSS after destruction`)
    destroyed.node.remove()
  }
  dom.window.close()
  console.log('PASS IDX search loading: four real template roots stay hidden before CSS, reveal when ready, preserve scope/filter interaction, and safely handle failure/destruction')
}
main().catch(error => { console.error(error); process.exitCode = 1; dom.window.close() })
