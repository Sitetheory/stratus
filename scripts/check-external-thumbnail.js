const assert = require('assert/strict')
const fs = require('fs')
const vm = require('vm')
const ts = require('typescript')
const source = fs.readFileSync('packages/runtime/src/stratus.ts', 'utf8')
const start = source.indexOf('Stratus.Internals.LoadStratusSrcElements =')
const end = source.indexOf('Stratus.Internals.SchedulePassiveStratusSrcLoad =', start)
const code = ts.transpileModule(source.slice(start, end), { compilerOptions: { target: ts.ScriptTarget.ES2020 } }).outputText
function load (attrs, lateSource) {
  const node = { tagName: 'DIV', parentElement: null, getAttribute: name => attrs[name] }
  let loaded = null
  const el = { attr (name, value) { if (arguments.length === 2) { attrs[name] = value; return this } return attrs[name] }, hasClass: () => false }
  const Stratus = { Environment: { get: () => null }, RegisterGroup: { add () {} }, Internals: { LoadImage (group) { loaded = group.el.attr ('data-src') }, OnScroll () {}, SchedulePassiveStratusSrcLoad () {} } }
  const context = { Stratus, document: { querySelectorAll: () => [node] }, window: { location: { protocol: 'https:', href: 'https://hellomarket.io/Why' } }, URL, isString: x => typeof x === 'string', hydrate: x => x, dehydrate: x => x, forEach: (xs, fn) => xs.forEach(fn), jQuery: () => el }
  vm.runInNewContext(code, context)
  Stratus.Internals.LoadStratusSrcElements()
  if (lateSource) {
    assert.equal(loaded, null)
    attrs['data-stratus-src-natural-ratio-src'] = lateSource
    Stratus.Internals.LoadStratusSrcElements(true)
  }
  return loaded
}
const thumbnail = 'https://i.vimeocdn.com/video/example-d_295x166'
assert.equal(load ({ 'data-stratus-src': 'true', 'data-stratus-src-natural-ratio-src': thumbnail, 'data-stratus-src-resize': 'false' }), thumbnail)
assert.equal(load ({ 'data-stratus-src': 'true', 'data-src': '/primary.jpg', 'data-stratus-src-natural-ratio-src': thumbnail }), '/primary.jpg')
assert.equal(load ({ 'data-stratus-src': 'false', 'data-stratus-src-natural-ratio-src': thumbnail }), null)
assert.equal(load ({ 'data-stratus-src': 'true' }), null)
assert.equal(load ({ 'data-stratus-src': 'true' }, thumbnail), thumbnail)
console.log('External thumbnail registration checks passed')
