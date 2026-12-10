const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const ts = require('typescript')
const _ = require('lodash')
function compile(file, dependencies, globals = {}) {
    const exports = {}
    vm.runInNewContext(ts.transpileModule(fs.readFileSync(file, 'utf8'), {
        compilerOptions: {module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true}
    }).outputText, Object.assign({exports, require: dependencies, console: {log() {}, warn() {}, error() {}}, setTimeout}, globals))
    return exports
}
const environment = {cookie: () => null}
const misc = compile('packages/core/src/misc.ts', () => _)
const events = {EventManager: class {on() {} trigger() {} throttleTrigger() {}}}
const modelBase = compile('packages/core/src/datastore/modelBase.ts', name => ({
    lodash: _, '../misc': misc, '../environment': environment, '../events/eventManager': events
})[name])
const errorBase = {ErrorBase: class extends Error {constructor(info) { super(info.message); this.payload = info.payload }}}
let reply
const toasts = []
const {Model} = compile('packages/angularjs/src/services/model.ts', name => ({
    'ts-transformer-keys': {keys: () => []},
    lodash: _,
    '@stratusjs/runtime/stratus': {Stratus: {Services: {}, Data: {}, Api: {}, BaseUrl: '/'}},
    '@stratusjs/core/errors/errorBase': errorBase,
    '@stratusjs/core/misc': misc,
    '@stratusjs/core/datastore/modelBase': modelBase,
    '@stratusjs/core/environment': environment,
    '@stratusjs/core/datastore/xhr': {XHR: class {
        constructor() { this.status = 200 }
        send() { return Promise.resolve(_.cloneDeep(reply)) }
        getAllResponseHeaders() { return {} }
    }},
    '../injector': {getInjector: () => null},
    './collection': {Collection: class {}},
    'toastify-js': {__esModule: true, default: options => ({showToast: () => toasts.push(options.text)})}
})[name] || {})
const saved = {id: 364, name: 'Analytics', accountId: 'G-ABCDE12345'}
const refusal = {
    meta: {success: false, status: [{code: 'VALIDATION', type: 'error', message: 'Enter a Google Analytics 4 Measurement ID.'}]},
    payload: Object.assign({}, saved, {accountId: 'UA-12345'})
}
async function main() {
    const model = new Model({target: 'Integration', received: true, watch: false, toast: true}, saved)
    model.completed = true
    model.url = () => '/Api/Integration/364'
    model.data.accountId = 'UA-12345'
    model.handleChanges()
    assert.equal(model.changed, true, 'The edit must be pending before the save')
    reply = refusal
    await model.sync('PUT', model.toJSON({patch: true}))
    assert.equal(model.recv.accountId, 'G-ABCDE12345', 'A refused save must not become the saved baseline')
    model.handleChanges()
    assert.equal(model.changed, true, 'A refused value must still count as unsaved')
    assert.deepEqual(JSON.parse(JSON.stringify(model.toJSON({patch: true}))), {accountId: 'UA-12345'},
        'The next save must send the refused field again')
    assert.equal(model.data.accountId, 'UA-12345', 'The typed value stays in the form')
    assert.equal(toasts.length, 1, 'The refusal message is still shown')
    reply = {meta: refusal.meta, payload: Object.assign({}, saved, {name: 'Renamed elsewhere'})}
    await model.sync('GET')
    assert.equal(model.recv.name, 'Renamed elsewhere', 'A fetch that carries a warning still takes its payload')
    console.log('PASS a refused save keeps the last saved values as the baseline and leaves the edit unsaved')
}
// The model's change watcher keeps a timer running, so the process is ended explicitly
main().then(() => process.exit(0), error => { console.error(`FAIL ${error.message}`); process.exit(1) })
