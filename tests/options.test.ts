import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { parseDelay, parseOptions, queryString } from '../lib/options';
import { selectProducts, validateProducts } from '../lib/catalog';
import { fixtureProducts } from '../lib/fixtures';
describe('delay validation', function () {
  it('defaults malformed, repeated and unsafe values', function () {
    for (const value of [undefined, '', 'abc', '1.5', 'Infinity', '1e3', '999999999999999999999', ['1','2']]) assert.equal(parseDelay(value), 1500);
  });
  it('clamps integers and accepts both boundaries', function () {
    for (const [value, expected] of [['-1',0],['0',0],['1500',1500],['5000',5000],['5001',5000]] as const) assert.equal(parseDelay(value), expected);
  });
  it('only enables fixtures explicitly and shares settings', function () {
    assert.deepEqual(parseOptions({source:'unknown'}), {delay:1500,source:'dummyjson',view:'catalog'});
    assert.equal(queryString(parseOptions({delay:'2500',source:'fixture'})), 'delay=2500&source=fixture');
    assert.equal(queryString(parseOptions({delay:'2500',source:'fixture',view:'dashboard'})), 'delay=2500&source=fixture&view=dashboard');
    for (const view of [undefined, 'unknown', ['dashboard','catalog']]) assert.equal(parseOptions({view}).view,'catalog');
    assert.equal(parseOptions({view:'dashboard'}).view,'dashboard');
  });
});
describe('catalog behavior', function () {
  it('combines case insensitive search and category', function () {
    assert.equal(selectProducts(fixtureProducts,' ARC ', '', 'title', false)[0].title,'Arc desk lamp');
    assert.equal(selectProducts(fixtureProducts,'arc', 'Home', 'title', false).length,0);
  });
  it('sorts numbers and text in both directions without mutating data', function () {
    const before = [...fixtureProducts];
    assert.equal(selectProducts(fixtureProducts,'','','price',false)[0].price,12);
    assert.equal(selectProducts(fixtureProducts,'','','price',true)[0].price,83.25);
    assert.equal(selectProducts(fixtureProducts,'','','stock',false)[0].stock,0);
    assert.equal(selectProducts(fixtureProducts,'','','title',true)[0].title,'Tide glass vase');
    assert.deepEqual(fixtureProducts,before);
  });
  it('returns no matches and rejects malformed or oversized responses', function () {
    assert.equal(selectProducts(fixtureProducts,'missing','','title',false).length,0);
    assert.deepEqual(validateProducts({products:[{...fixtureProducts[0],extra:'ignored'}]}),[fixtureProducts[0]]);
    for (const value of [null,{}, {products:[{id:1}]}, {products:Array(21).fill(fixtureProducts[0])}, {products:[{...fixtureProducts[0],price:NaN}]}]) assert.throws(() => validateProducts(value));
  });
});
