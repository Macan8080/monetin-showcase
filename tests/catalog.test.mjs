import test from 'node:test';
import assert from 'node:assert/strict';
import { catalog, filterWorks, getCreator, formatPrice } from '../lib/catalog.mjs';
test('catalog meets minimums with valid references and unique slugs',()=>{
 assert.ok(catalog.works.length>=12);assert.ok(catalog.creators.length>=6);assert.ok(catalog.categories.length>=4);
 assert.equal(new Set(catalog.works.map(w=>w.slug)).size,catalog.works.length);
 for(const work of catalog.works){assert.ok(getCreator(work.creator));assert.ok(catalog.categories.some(c=>c.slug===work.category));assert.ok(work.problem&&work.audience&&work.includes.length&&work.gallery.length);}
});
test('search supports work, creator, keyword and normalized whitespace/case',()=>{
 assert.equal(filterWorks('  STUDIO KIT  ')[0].slug,'studio-kit');
 assert.ok(filterWorks('nadia').every(w=>w.creator==='nadia-putri'));
 assert.ok(filterWorks('UMKM').length>0);
 assert.deepEqual(filterWorks('zzzz-no-result'),[]);
 assert.equal(filterWorks('   ').length,catalog.works.length);
});
test('search intersects category and rejects unknown category',()=>{
 assert.ok(filterWorks('nadia','template').length>0);
 assert.ok(filterWorks('nadia','template').every(w=>w.category==='template'&&w.creator==='nadia-putri'));
 assert.deepEqual(filterWorks('','unknown'),[]);
});
test('prices distinguish free, fixed, and starting prices',()=>{
 assert.equal(formatPrice({price:0}),'Gratis');assert.match(formatPrice({price:149000}),/149.000/);assert.match(formatPrice({price:1500000,startingPrice:true}),/^Mulai/);
});
