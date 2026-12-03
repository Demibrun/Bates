import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const handlers = new Map(), app = {innerHTML:''}, root = {innerHTML:''}, error = {textContent:''}, payout = {textContent:''}, stored = new Map();
const document = {getElementById:id=>id==='root'?root:null, querySelector:selector=>({'#app':app,'#error':error,'#payout':payout})[selector]||null, querySelectorAll:()=>[], addEventListener:(type,fn)=>handlers.set(type,[...(handlers.get(type)||[]),fn])};
const context = {document,window:{scrollTo(){},matchMedia:()=>({matches:true}),setTimeout(){}},localStorage:{getItem:k=>stored.get(k)||null,setItem:(k,v)=>stored.set(k,v)},setTimeout(){},confirm:()=>true,console};
vm.runInNewContext(readFileSync('dist/app.js','utf8'),context);
const fire=(type,target)=>(handlers.get(type)||[]).forEach(fn=>fn({target}));
const click=dataset=>fire('click',{closest:()=>({dataset})});
const input=(id,value)=>fire('input',{id,value});
click({nav:'trade'});
assert.match(app.innerHTML,/United States/);
assert.match(app.innerHTML,/Card value \(USD\)/);
assert.match(app.innerHTML,/data-name="hulu"/);
for (const [region, currency, name] of [['CA','CAD','Canada'],['AU','AUD','Australia'],['EU','EUR','Europe']]) {
  click({region});
  assert.match(app.innerHTML,new RegExp(`Card value \\(${currency}\\)`));
  assert.match(app.innerHTML,new RegExp(`data-region="${region}" class="region-option active"`));
  assert.match(app.innerHTML,new RegExp(`src="flags/${region.toLowerCase()}\\.svg"`));
  assert.match(app.innerHTML,new RegExp(name));
  assert.doesNotMatch(app.innerHTML,/data-name="hulu"/);
}
click({card:'Steam'});
input('value','100');
click({action:'continue'});
assert.match(app.innerHTML,/Europe \(EUR\)/);
assert.match(app.innerHTML,/100 EUR/);
click({action:'confirm-trade'});
const saved=JSON.parse(stored.get('bates-demo-v2'));
assert.equal(saved.transactions[0].region,'EU');
assert.equal(saved.transactions[0].rate,1341);
assert.equal(saved.transactions[0].amount,134100);
click({nav:'activity'});
assert.match(app.innerHTML,/100 EUR/);
assert.match(app.innerHTML,/Europe \(EUR\)/);
console.log('Region flows passed: catalogue filtering, currencies, estimates, confirmation, and history.');
