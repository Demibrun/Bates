import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const handlers=new Map(),app={innerHTML:''},root={innerHTML:''};
const document={getElementById:id=>id==='root'?root:null,querySelector:s=>s==='#app'?app:null,querySelectorAll:()=>[],addEventListener:(type,fn)=>handlers.set(type,[...(handlers.get(type)||[]),fn])};
const context={document,window:{scrollTo(){},matchMedia:()=>({matches:true}),setTimeout(){}},localStorage:{getItem(){return null},setItem(){}},setTimeout(){},console};
vm.runInNewContext(readFileSync('dist/app.js','utf8')+'\n;globalThis.rateHarness={quote:cardQuote,sheet:rateSheet};',context);
const {quote,sheet}=context.rateHarness;
const find=(id,title,detail)=>sheet.find(g=>g.id===id)?.items.find(i=>i.title===title&&i.detail===detail)?.rate;
for(const [id,title,detail,expected] of [
  ['itunes','US A','$50','6.10'],['itunes','US A','$100 or $150','6.25'],['itunes','US A','$200','6.27'],['itunes','US A','$300 or $500','6.28'],['itunes','Germany','150+','5.10'],['itunes','New Zealand','NZD','3.12'],['itunes','Australia','AUD 300','3.57'],['itunes','United Kingdom','GBP 150','6.45'],['itunes','Switzerland','CHF','6.50'],['itunes','Canada','CAD 200','3.85'],
  ['google','United States','USD','4.85'],['google','Canada','CAD','2.75'],['google','United Kingdom','GBP','4.15'],['google','Australia','AUD','2.25'],['google','Europe','EUR','4.05'],['google','Switzerland','CHF','4.15'],
  ['steam','United States','USD','5.55'],['steam','United Kingdom','GBP','7.20'],['steam','Australia','AUD','3.55'],['steam','Canada','CAD','3.72'],['steam','Europe','EUR','6.03'],['steam','New Zealand','NZD','2.85'],['steam','Switzerland','CHF','6.50'],['steam','Poland','PLN','1.23'],
  ['prepaid','Amex','3779 / 3751 · 500','Ask'],['prepaid','Vanilla','4097 / 4118 · 500','3.00'],['prepaid','Vanilla','4097 / 4118 · single 100','2.50'],['prepaid','Visa','4358 / 4034 / 511332 · 100 or 150','4.30'],['prepaid','Visa','4358 / 4034 / 511332 · 500','4.40'],['prepaid','Canadian Vanilla PIC','5203 / 4850 · CAD 100–300','2.30'],['prepaid','Canadian Vanilla PIC','5203 / 4850 · CAD 350+','2.40'],['prepaid','Australian Vanilla PIC','4748 / 4344 · AUD 100–500','3.35'],['prepaid','Canadian card','5336 / 511340 · CAD 100–200','2.10'],['prepaid','Canadian Vanilla','4263 · CAD 50+','Ask'],['prepaid','Canadian Vanilla','4263 · CAD 100 or 150','2.10'],['prepaid','Canadian Vanilla','4263 · CAD 500','2.50'],['prepaid','Netspend','5394 / 5290 / 4769 · 100–250','4.75'],['prepaid','Netspend','5394 / 5290 / 4769 · 300+','4.95'],
  ['other','Footlocker','','5.40'],['other','Nike','','5.10'],['other','Sephora','','5.00'],['other','Macy’s','','5.50'],['other','Xbox','','4.60'],['other','Razer','','5.50'],['other','eBay','100','3.70'],['other','Coach','','Ask'],['other','Nordstrom','','4.30'],['other','CVS','','5.30'],['other','Target','','4.50'],['other','GameStop','','Ask'],['other','Uber','','4.25'],['other','Lululemon','','4.70'],['other','One4','','5.65'],['other','DoorDash','','4.20'],['other','Paysafe','','5.20'],['other','Roblox','','3.75'],['other','ChatGPT','','Ask'],['other','PSN','','4.40'],
  ['amazon','Cash receipt','50–100','3.55'],['amazon','Debit / no receipt','Denomination not specified','3.50'],['amazon','US e-code','50–100','3.50']
]) assert.equal(find(id,title,detail),expected,`${id}: ${title} ${detail}`);
assert.equal(quote('Apple','US',100).rate,null);
assert.equal(quote('Steam','EU',100).rate,null);
assert.match(quote('Apple','US',100).reason,/payout-unit confirmation/);
const click=dataset=>(handlers.get('click')||[]).forEach(fn=>fn({target:{closest:()=>({dataset})}}));
click({nav:'rates'});
assert.match(app.innerHTML,/Gift card rates/);
assert.match(app.innerHTML,/The payout unit is not confirmed/);
assert.match(app.innerHTML,/Cash receipt/);
assert.match(app.innerHTML,/CAD 4263 sheet says/);
console.log('Rate board checks passed: supplied categories, conditions, figures, and unconfirmed payouts.');
