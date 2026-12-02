const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const ts = require('typescript')
const _ = require('lodash')
function compile(file, dependencies) {
    const exports = {}
    vm.runInNewContext(ts.transpileModule(fs.readFileSync(file, 'utf8'), {
        compilerOptions: {module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true}
    }).outputText, {exports, require: dependencies, console})
    return exports
}
const misc = compile('packages/core/src/misc.ts', name => {
    assert.equal(name, 'lodash')
    return _
})
const {ModelBase} = compile('packages/core/src/datastore/modelBase.ts', name => {
    if (name === 'lodash') return _
    if (name === '../misc') return misc
    if (name === '../environment') return {cookie: () => null}
    if (name === '../events/eventManager') return {EventManager: class {throttleTrigger() {}}}
    throw new Error(name)
})
const plain = value => JSON.parse(JSON.stringify(value))
for (const [before, after] of [
    [[0], [2]], [[2], [0]], [[0, 2], [2, 0]], [[true], [false]],
    [[null], [2]], [[2], [null]], [['value'], ['']], [[1], ['1']],
    [[[0]], [[2]]], [[{id: 1}], [{id: 2}]], [[1, 2], [2, 3]],
    [[0], []], [[], [2]]
]) {
    const model = new ModelBase({version: {meta: {service: _.cloneDeep(before)}}})
    model.data.version.meta.service = _.cloneDeep(after)
    model.handleChanges()
    assert.equal(model.changed, true, `${JSON.stringify(before)} -> ${JSON.stringify(after)} must mark dirty`)
    assert.deepEqual(plain(model.toJSON({patch: true})), {version: {meta: {service: after}}})
    assert.deepEqual(plain(model.recv.version.meta.service), before, 'Dirty detection must not mutate the received snapshot')
    model.data.version.meta.service = _.cloneDeep(before)
    model.handleChanges()
    assert.equal(model.changed, false, 'Reverting the selection must clear dirty state')
}
const inPlace = new ModelBase({version: {meta: {service: [0]}}})
inPlace.data.version.meta.service.splice(0, 1, 2)
inPlace.handleChanges()
assert.equal(inPlace.changed, true, 'In-place equal-length replacement must be detected')
const ignored = new ModelBase({items: [{id: 1, displayOnly: 0}]}, {ignoreKeys: ['displayOnly']})
ignored.data.items[0].displayOnly = 2
ignored.handleChanges()
assert.equal(ignored.changed, false, 'Nested ignored fields must remain ignored')
console.log('PASS actual ModelBase dirty flag and full-array save payload for primitive/object replacements, reorders, clears, in-place changes, reverts and ignored fields')
