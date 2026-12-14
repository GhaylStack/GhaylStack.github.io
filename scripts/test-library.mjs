import test from 'node:test';
import assert from 'node:assert/strict';
import '../library/indexer.js';

const {find, read, prepare, fold} = globalThis.GhaylGuides;
const sample = {title:'Recurring service', description:'Find a shop', url:'maintenance/', text:'Book an inspection.'};
const product = {id:'fleet', name:'Ghayl Fleet', topics:{maintenance:'maintenance الصيانة'}};
const rows = records => prepare(product,read(records, '/ghayl-fleet','en'));

test('rank a topic before incidental title or text matches', () => {
  const data = rows([{...sample, url:'outlook/', title:'Maintenance calendar'},sample]);
  assert.equal(find(data,'Maintenance','all')[0].topic,'maintenance');
  assert.equal(find(data,'الصِّـيَانَة','fleet')[0].topic,'maintenance');
  assert.equal(find(data,'inspection fleet','all').length,2);
  assert.deepEqual(find(data,'inspection','ai'),[]);
  assert.deepEqual(find(data,'inspection desk','all'),[]);
});
test('fold diacritics, mixed numerals and Arabic variants', () => {
  assert.equal(fold('إِدَارَة ١۲٣'),'اداره 123');
  assert.equal(fold('.NET 11 + C#'),'net 11 + c#');
  assert.equal(fold('فِــي ۲٣'),'في 23');
});
test('resolve relative and absolute guide paths within their owner', () => {
  for (const url of ['maintenance/', '/ghayl-fleet/docs/en/maintenance/']) {
    assert.equal(rows([{...sample, url}])[0].url,'/ghayl-fleet/docs/en/maintenance/');
  }
  assert.equal(read([{...sample,url:'models/'}],'/ghayl-ai','ar')[0].url,'/ghayl-ai/docs/ar/models/');
});
test('invalid, cross-product, repeated or missing guides reject that catalog', () => {
  for (const url of ['..','../docs/','/docs/en/other/','%2e%2e/','//example.org/','https://example.org/', '/ghayl-fleet/docs/ar/trips/','trips/?q=1']) {
    assert.throws(()=>rows([{...sample,url}]));
  }
  for (const data of [null,[],[sample,sample],[{...sample,text:null}]]) assert.throws(()=>rows(data));
});
test('localized title fallback leads to the current language', () => {
  const other = read([{...sample,title:'جدول المركبات'}],'/ghayl-fleet','ar');
  const data = prepare(product,read([sample],'/ghayl-fleet','en'),other);
  assert.equal(find(data,'جدول المركبات','all')[0].url,'/ghayl-fleet/docs/en/maintenance/');
});
