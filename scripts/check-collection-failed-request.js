const assert = require('assert/strict')
const fs = require('fs')
const ts = require('typescript')
const vm = require('vm')
const { test } = require('node:test')
const source = fs.readFileSync('packages/angularjs/src/services/collection.ts', 'utf8')
const tree = ts.createSourceFile('collection.ts', source, ts.ScriptTarget.Latest, true)
const collection = tree.statements.find(n => ts.isClassDeclaration(n) && n.name.text === 'Collection')
const names = ['failRequest', 'sync']
const methods = collection.members.filter(n => n.name && names.includes(n.name.getText(tree))).map(n => n.getText(tree))
assert.equal(methods.length, names.length)
const compiled = ts.transpileModule(`exports.Collection = class { ${methods.join('\n')} }`, {
    compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.CommonJS }
}).outputText
const create = (prewarm = {}) => {
    const requests = []
    const events = []
    const context = { exports: {}, console: { error() {}, warn() {} }, window: { StratusApiPrewarm: prewarm },
        XHR: class { send() { return new Promise((resolve, reject) => requests.push({ resolve, reject })) }
            getAllResponseHeaders() { return {} } },
        ErrorBase: Error, clone: v => ({ ...v }), cloneDeep: v => structuredClone(v), isUndefined: v => v === undefined,
        isObject: v => v !== null && typeof v === 'object', isArray: Array.isArray, isEmpty: v => !v, forEach() {} }
    vm.runInNewContext(compiled, context)
    const instance = new context.exports.Collection()
    Object.assign(instance, { syncCount: 0, pending: false, error: false, completed: false, headers: {}, models: [],
        cacheResponse: {}, cacheHeaders: {}, url: () => '/Api/Content', header: { set() {} },
        meta: { set() {}, has: () => false, get: () => null, clearTemp() {} }, inject(models) { this.models = models },
        throttleTrigger: name => events.push(name), trigger: name => events.push(name) })
    return { instance, requests, events }
}
const settle = () => new Promise(resolve => setImmediate(resolve))
const flags = i => [i.pending, i.error, i.completed]

test('a failed request is no longer pending, and is marked as an error', async () => {
    const { instance, requests, events } = create()
    const failure = new Error('offline')
    const request = instance.sync()
    assert.deepEqual(flags(instance), [true, false, false])
    requests[0].reject(failure)
    await assert.rejects(request, error => error === failure)
    assert.deepEqual(flags(instance), [false, true, false])
    assert.deepEqual(events, ['change', 'error'])
})
test('a failed prewarmed request is retried once, then marked as an error', async () => {
    const { instance, requests } = create({ '/Api/Content': Promise.reject(new Error('prewarm')) })
    const request = instance.sync()
    await settle()
    assert.deepEqual(flags(instance), [true, false, false])
    requests[0].reject(new Error('offline'))
    await assert.rejects(request)
    assert.deepEqual(flags(instance), [false, true, false])
})
test('a new request clears the error and can succeed', async () => {
    const { instance, requests } = create()
    const first = instance.sync()
    requests[0].reject(new Error('offline'))
    await assert.rejects(first)
    instance.url = () => '/Api/Content?p=2'
    const second = instance.sync()
    assert.deepEqual(flags(instance), [true, false, false])
    requests[1].resolve([1])
    await second
    assert.deepEqual(flags(instance), [false, false, true])
})
test('an older request that fails leaves a newer one loading', async () => {
    const { instance, requests } = create({})
    const older = instance.sync()
    instance.url = () => '/Api/Content?p=2'
    const newer = instance.sync()
    requests[0].reject(new Error('aborted'))
    await assert.rejects(older)
    assert.deepEqual(flags(instance), [true, false, false])
    requests[1].resolve([1])
    await newer
    assert.deepEqual(flags(instance), [false, false, true])
})
