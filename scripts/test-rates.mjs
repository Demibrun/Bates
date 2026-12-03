import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const app={innerHTML:''},root={innerHTML:''};
const document={getElementById:id=>id==='root'?root:null,querySelector:s=>s==='#app'?app:null,querySelectorAll:()=>[],addEventListener(){}};
const context={document,window:{scrollTo(){},matchMedia:()=>({matches:true}),setTimeout(){}},localStorage:{getItem(){return null},setItem(){}},setTimeout(){},console};
vm.runInNewContext(readFileSync('dist/app.js','utf8')+'\n;globalThis.rateHarness={quote:cardQuote,setPaysafe:x=>paysafeCountry=x,setSephora:x=>sephoraPrefix=x,setMacys:x=>macysStart=x};',context);
const h=context.rateHarness;
const fixtures=[
  ['Apple','US',100,1373],['Apple','US',150,1373],['Apple','US',250,1351],['Apple','US',200,1382],['Apple','US',300,1382],['Apple','US',350,1382],['Apple','US',400,1382],['Apple','US',450,1382],['Apple','US',500,1382],
  ['Razer','US',100,1220],['Razer Green','US',100,1205],['Xbox','US',100,1000],['Google Play','US',100,1063],['Footlocker','US',100,1182],['Footlocker','US',500,1182],['Nordstrom','US',100,943],['Nordstrom','US',500,943],
  ['Steam','US',100,1226],['Steam','EU',100,1341],['Steam','GB',100,1590],['Steam','CA',100,831],['Steam','AU',100,796],['Steam','NZ',100,648],['Steam','CH',100,1434]
];
for(const [card,region,amount,rate] of fixtures) assert.equal(h.quote(card,region,amount).rate,rate,`${card} ${region} ${amount}`);
assert.equal(h.quote('Apple','US',50).rate,null);
assert.match(h.quote('Apple','US',50).notes.join(' '),/1,334 \(5S\)/);
assert.equal(h.quote('Apple','CA',100).rate,null);
assert.equal(h.quote('Amazon','US',100).rate,null);
assert.equal(h.quote('Footlocker','US',99).rate,null);
assert.equal(h.quote('Paysafe','EU',50).rate,null);
h.setPaysafe('Greece');
assert.equal(h.quote('Paysafe','EU',10).rate,1193);
assert.equal(h.quote('Paysafe','EU',49).rate,1193);
assert.equal(h.quote('Paysafe','EU',50).rate,1302);
assert.equal(h.quote('Paysafe','EU',150).rate,1302);
assert.equal(h.quote('Paysafe','EU',151).rate,null);
h.setPaysafe('Other'); assert.equal(h.quote('Paysafe','EU',50).rate,null);
h.setSephora('6330'); assert.equal(h.quote('Sephora','US',100).rate,null);
for(const p of ['6347','6358','6341','6206']){h.setSephora(p);assert.equal(h.quote('Sephora','US',100).rate,null)}
h.setSephora('1234'); assert.equal(h.quote('Sephora','US',50).rate,1019); assert.equal(h.quote('Sephora','US',99).rate,1019); assert.equal(h.quote('Sephora','US',100).rate,1063); assert.equal(h.quote('Sephora','US',500).rate,1063);
assert.equal(h.quote("Macy's",'US',100).rate,null); h.setMacys('9'); assert.equal(h.quote("Macy's",'US',100).rate,1204); assert.equal(h.quote("Macy's",'US',300).rate,1204); assert.equal(h.quote("Macy's",'US',301).rate,null);
console.log('Rate sheet checks passed for supplied tiers, restrictions and inquiry cases.');
