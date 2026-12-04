const assert = require('assert/strict')
const fs = require('fs')
const vm = require('vm')
const ts = require('typescript')
const { JSDOM } = require('jsdom')
const lodash = require('lodash')
const source = fs.readFileSync(process.env.STRATUS_RUNTIME_SOURCE || 'packages/runtime/src/stratus.ts', 'utf8')
const registrationStart = source.indexOf('Stratus.Internals.LoadStratusSrcElements =')
const registrationEnd = source.indexOf('Stratus.Internals.SchedulePassiveStratusSrcLoad =', registrationStart)
const loadStart = source.indexOf('Stratus.Internals.LoadImage =')
const loadEnd = source.indexOf('Stratus.Internals.Location =', loadStart)
const code = ts.transpileModule(source.slice(loadStart, loadEnd) + source.slice(registrationStart, registrationEnd), { compilerOptions: { target: ts.ScriptTarget.ES2020 } }).outputText
function fixture (attrs) {
  const dom = new JSDOM('<body><div style="width:300px;height:200px"></div></body>', { url: 'https://hellomarket.io/Why' })
  const { window } = dom
  const jQuery = require('jquery')(window)
  const node = window.document.querySelector('div')
  const el = jQuery(node)
  for (const [name, value] of Object.entries(attrs)) el.attr(name, value)
  Object.defineProperties(node, { offsetWidth: { value: 300 }, offsetHeight: { value: 200 } })
  const requests = []
  class Image {
    set src (value) { this.url = value; requests.push(this) }
  }
  const hydrate = value => { try { return JSON.parse(value) } catch (_) { return value } }
  const Stratus = { Environment: { get: name => name === 'devicePixelRatio' ? 1 : 0 }, RegisterGroup: { add () {} }, DOM: { complete: fn => fn() }, Internals: { IsOnScreen: () => true, OnScroll () {}, SchedulePassiveStratusSrcLoad () {} } }
  const context = { ...lodash, Stratus, document: window.document, window, Image, URL, hydrate, dehydrate: JSON.stringify, jQuery, placeholderImageSrc: 'data:image/gif;base64,placeholder', cookie: () => false, console, setTimeout, clearTimeout }
  vm.runInNewContext(code, context)
  const scan = () => Stratus.Internals.LoadStratusSrcElements(true)
  const finish = request => request.onload()
  return { node, el, requests, scan, finish, close: () => window.close() }
}
const thumbnail = 'https://i.vimeocdn.com/video/example-d_295x166'
for (const attribute of ['data-stratus-src', 'stratus-src', 'data-src']) {
  const f = fixture({ 'data-stratus-src': 'true', [attribute]: 'true', 'data-stratus-src-natural-ratio-src': thumbnail, 'data-stratus-src-resize': 'false' })
  f.scan()
  assert.equal(f.requests[0].url, thumbnail)
  f.finish(f.requests[0])
  assert(f.el.hasClass('loaded'))
  f.el.attr(attribute, 'https://images.example.com/explicit')
  f.scan()
  assert.equal(f.el.attr('data-src'), 'https://images.example.com/explicit')
  assert.equal(f.requests[1].url, 'https://images.example.com/explicit')
  f.finish(f.requests[1])
  assert(f.el.css('background-image').includes('images.example.com/explicit'))
  f.finish(f.requests[0])
  assert(f.el.css('background-image').includes('images.example.com/explicit'), 'old fallback completion cannot overwrite the explicit source')
  f.close()

  if (attribute === 'data-src') continue
  const disabled = fixture({ [attribute]: 'false', 'data-stratus-src-natural-ratio-src': thumbnail })
  disabled.scan()
  assert.equal(disabled.requests.length, 0)
  assert.equal(disabled.el.attr('data-src'), undefined)
  disabled.close()
}
const late = fixture({ 'data-stratus-src': 'true', 'data-stratus-src-resize': 'false' })
late.scan()
assert.equal(late.requests.length, 0)
late.el.attr('data-stratus-src-natural-ratio-src', thumbnail)
late.scan()
assert.equal(late.requests[0].url, thumbnail)
late.el.attr('data-stratus-src', 'https://images.example.com/late-explicit')
late.scan()
assert.equal(late.requests[1].url, 'https://images.example.com/late-explicit', 'a pending fallback must not block a higher-priority source')
late.finish(late.requests[0])
assert.equal(late.el.attr('data-stratus-src-pending-src'), '"https://images.example.com/late-explicit"')
late.finish(late.requests[1])
assert(late.el.css('background-image').includes('late-explicit'))
late.close()
const changed = fixture({ 'data-stratus-src': 'true', 'data-stratus-src-natural-ratio-src': thumbnail, 'data-stratus-src-resize': 'false' })
changed.scan()
changed.finish(changed.requests[0])
changed.el.attr('data-stratus-src-natural-ratio-src', thumbnail + '-new')
changed.scan()
assert.equal(changed.requests[1].url, thumbnail + '-new')
changed.finish(changed.requests[1])
assert(changed.el.css('background-image').includes('example-d_295x166-new'))
changed.close()
const primary = fixture({ 'data-stratus-src': 'true', 'data-src': 'https://images.example.com/primary', 'data-stratus-src-natural-ratio-src': thumbnail })
primary.scan()
assert.equal(primary.requests[0].url, 'https://images.example.com/primary')
primary.close()
console.log('External thumbnail registration/loading checks passed (late explicit sources, stale completion and both disable spellings)')
