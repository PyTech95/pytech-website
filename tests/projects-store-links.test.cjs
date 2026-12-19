// Projects can carry Play Store / App Store links (Admin → Projects), shown on Our Work under "Live now".
// Run from the repository root: node --test tests/projects-store-links.test.cjs
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const source = fs.readFileSync('frontend/app/api/[[...path]]/route.js', 'utf8');
const start = source.indexOf('    const storeLinkError = ');
const end = source.indexOf("    if (route === '/projects' && method === 'GET')");
assert.ok(start > 0 && end > start, 'store link check not found in route.js');
const storeLinkError = new Function(`${source.slice(start, end)}; return storeLinkError;`)();

test('empty or missing store links are allowed', () => {
  assert.equal(storeLinkError({}), null);
  assert.equal(storeLinkError({ playStoreUrl: '', appStoreUrl: '' }), null);
});

test('real Play Store and App Store links are accepted', () => {
  assert.equal(storeLinkError({ playStoreUrl: 'https://play.google.com/store/apps/details?id=com.pytech.pos' }), null);
  assert.equal(storeLinkError({ appStoreUrl: 'https://apps.apple.com/in/app/pytech/id1234567890' }), null);
  assert.equal(storeLinkError({ appStoreUrl: ' https://apps.apple.com/in/app/pytech/id1 ' }), null);
});

test('other sites, plain http and scripts are refused with a clear message', () => {
  assert.match(storeLinkError({ playStoreUrl: 'https://example.com/app' }), /play\.google\.com/);
  assert.match(storeLinkError({ playStoreUrl: 'javascript:alert(1)' }), /play\.google\.com/);
  assert.match(storeLinkError({ appStoreUrl: 'http://apps.apple.com/in/app/x/id1' }), /apps\.apple\.com/);
  assert.match(storeLinkError({ appStoreUrl: 42 }), /apps\.apple\.com/);
});
