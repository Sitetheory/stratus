const assert = require('node:assert/strict')
const fs = require('node:fs')
const ts = require('typescript')
const _ = require('lodash')
const source = fs.readFileSync('packages/idx/src/property/list.component.ts', 'utf8')
const carousel = source.slice(source.indexOf('const carouselOptions ='), source.indexOf('            $scope.query ='))
const rows = source.slice(source.indexOf('            // Handle row displays'), source.indexOf('            $scope.displayOrderOptions ='))
const setup = ts.transpileModule(carousel + '\n' + rows, {compilerOptions: {target: ts.ScriptTarget.ES2020}}).outputText
function initialize(attrs) {
    const scope = {}
    new Function('$scope', '$attrs', 'isJSON', 'isPlainObject', 'isString', 'isNumber', setup)(
        scope, attrs, value => { try { JSON.parse(value); return true } catch (_) { return false } }, _.isPlainObject, _.isString, _.isNumber)
    return scope
}
for (const value of [undefined, '', 'null', '[]', 'false', 'true', '42', '"text"', '{invalid']) {
    const scope = initialize({carouselOptions: value})
    assert.equal(scope.carouselOptions.autoplay, false, String(value))
    assert.equal(scope.carouselOptions.autoplayDelay, 3000)
}
const scope = initialize({carouselOptions: JSON.stringify({autoplay: true, autoplayDelay: 4500, speed: 500, counter: 'bullets'})})
assert.equal(scope.carouselOptions.autoplay, true)
assert.equal(scope.carouselOptions.autoplayDelay, 4500)
assert.equal(scope.carouselOptions.speed, 500)
assert.deepEqual(scope.carouselOptions.counter, {render: 'bullets', clickable: true})
for (const [index, word] of ['one', 'two', 'three', 'four', 'five'].entries()) {
    for (const attrs of [{displayPerRow: String(index + 1)}, {displayPerRow: index + 1}, {displayPerRowText: word}]) {
        const row = initialize(attrs)
        assert.equal(row.displayPerRow, index + 1)
        assert.equal(row.displayPerRowText, word)
    }
}
assert.equal(initialize({}).displayPerRow, 2)
console.log('PASS IDX list defaults tolerate non-object JSON, preserve configured carousel options and support 1–5 columns')
