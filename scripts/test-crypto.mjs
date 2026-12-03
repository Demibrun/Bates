import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const handlers = new Map();
const app = { innerHTML: '' };
const error = { textContent: '' };
const payout = { textContent: '' };
const root = { innerHTML: '' };
const stored = new Map();
const document = {
  getElementById: id => id === 'root' ? root : null,
  querySelector: selector => ({ '#app': app, '#error': error, '#crypto-payout': payout })[selector] || null,
  querySelectorAll: () => [],
  addEventListener: (type, fn) => handlers.set(type, [...(handlers.get(type) || []), fn]),
};
const context = { document, window: { scrollTo() {}, matchMedia: () => ({ matches: true }), setTimeout() {} }, localStorage: { getItem: k => stored.get(k) || null, setItem: (k, v) => stored.set(k, v) }, setTimeout() {}, confirm: () => true, console };
vm.runInNewContext(readFileSync('dist/app.js', 'utf8'), context);
const fire = (type, target) => (handlers.get(type) || []).forEach(fn => fn({ target }));
const click = dataset => fire('click', { closest: () => ({ dataset }) });
const change = (id, value) => fire('change', { id, value });
const input = (id, value) => fire('input', { id, value });
const snapshot = () => JSON.parse(stored.get('bates-demo-v2'));

click({ nav: 'crypto' });
assert.match(app.innerHTML, /Trade crypto/);
click({ action: 'crypto-review' });
assert.match(app.innerHTML, /Review sell order/);
click({ action: 'crypto-confirm' });
assert.equal(snapshot().balance, 315000);
assert.equal(snapshot().crypto.BTC, 0.001);
assert.equal(snapshot().transactions[0].kind, 'crypto');
assert.equal(snapshot().transactions[0].direction, 'sell');
click({ action: 'crypto-again' });
change('crypto-asset', 'USDT');
click({ direction: 'buy' });
click({ action: 'crypto-review' });
click({ action: 'crypto-confirm' });
assert.equal(snapshot().balance, 300000);
assert.equal(snapshot().crypto.USDT, 60);
assert.equal(snapshot().transactions[0].direction, 'buy');
click({ action: 'crypto-again' });
click({ direction: 'sell' });
click({ action: 'crypto-review' });
click({ action: 'crypto-confirm' });
assert.equal(snapshot().balance, 315000);
assert.equal(snapshot().crypto.USDT, 50);
click({ action: 'crypto-again' });
change('crypto-asset', 'BTC');
click({ direction: 'buy' });
click({ action: 'crypto-review' });
click({ action: 'crypto-confirm' });
assert.equal(snapshot().balance, 215000);
assert.equal(snapshot().crypto.BTC, 0.002);
click({ action: 'crypto-again' });
input('crypto-quantity', '999999');
click({ action: 'crypto-review' });
assert.match(error.textContent, /balance is too low/);
assert.equal(snapshot().transactions.length, 6);
input('crypto-quantity', '0.000000001');
click({ action: 'crypto-review' });
assert.match(error.textContent, /up to 8 decimal places/);
click({ nav: 'activity' });
assert.match(app.innerHTML, /Bought USDT/);
assert.match(app.innerHTML, /Sold BTC/);
console.log('Crypto demo flows passed: BTC and USDT buys and sells, invalid amounts, insufficient funds, and activity.');
