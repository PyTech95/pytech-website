// The built-in store apps are copied once into the projects collection so Admin can edit them.
// Run from the repository root: node --test tests/live-apps-seed.test.cjs
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

async function load() {
  const { LIVE_APPS } = await import(pathToFileURL(path.resolve('frontend/lib/data.js')).href);
  globalThis.__LIVE_APPS = LIVE_APPS;
  const src = fs.readFileSync('frontend/lib/live-apps.js', 'utf8')
    .replace("import { LIVE_APPS } from './data';", 'const LIVE_APPS = globalThis.__LIVE_APPS;');
  const mod = await import('data:text/javascript,' + encodeURIComponent(src));
  return { ...mod, LIVE_APPS };
}

// Minimal stand-in for the two collections the seed touches.
function fakeDb(projects = []) {
  const rows = { projects: projects.map((p) => ({ ...p })), settings: [] };
  const match = (doc, f) => Object.entries(f).every(([k, v]) => doc[k] === v);
  const collection = (name) => ({
    findOne: async (f) => rows[name].find((d) => match(d, f)) || null,
    find: () => ({ toArray: async () => rows[name].map((d) => ({ ...d })) }),
    updateOne: async (f, u, o = {}) => {
      const d = rows[name].find((x) => match(x, f));
      if (d) { Object.assign(d, u.$set || {}); return { matchedCount: 1, upsertedCount: 0 }; }
      if (!o.upsert) return { matchedCount: 0, upsertedCount: 0 };
      rows[name].push({ ...f, ...(u.$setOnInsert || {}), ...(u.$set || {}) });
      return { matchedCount: 0, upsertedCount: 1 };
    },
  });
  return { rows, db: { collection } };
}

test('an empty site gets every built-in app as an editable Mobile App project', async () => {
  const { seedLiveApps, LIVE_APPS } = await load();
  const { rows, db } = fakeDb();
  assert.equal(await seedLiveApps(db), LIVE_APPS.length);
  assert.equal(rows.projects.length, LIVE_APPS.length);
  const tony = rows.projects.find((p) => p.name === 'TonYoga');
  assert.equal(tony.serviceSlug, 'mobile-apps');
  assert.match(tony.playStoreUrl, /play\.google\.com/);
  assert.match(tony.appStoreUrl, /apps\.apple\.com/);
});

test('an app already added in Admin (same store link, any URL form) is not added twice', async () => {
  const { seedLiveApps, LIVE_APPS } = await load();
  const { rows, db } = fakeDb([{ id: 'mine', name: 'Dhanvantri Global Rise', playStoreUrl: 'https://play.google.com/store/apps/details?id=com.dhanvantriglobalrise.app&hl=en_IN' }]);
  await seedLiveApps(db);
  assert.equal(rows.projects.filter((p) => /dhanvantri/i.test(p.name)).length, 1);
  assert.equal(rows.projects.length, LIVE_APPS.length);
});

test('seeding runs once: a second run adds nothing and a deleted app does not come back', async () => {
  const { seedLiveApps } = await load();
  const { rows, db } = fakeDb();
  await seedLiveApps(db);
  rows.projects = rows.projects.filter((p) => p.name !== 'NekSathi');
  const before = rows.projects.length;
  assert.equal(await seedLiveApps(db), 0);
  assert.equal(rows.projects.length, before);
});

test('short and long App Store links count as the same app', async () => {
  const { storeKey } = await load();
  assert.equal(storeKey('https://apps.apple.com/in/app/id6812641836'), storeKey('https://apps.apple.com/in/app/tonyoga/id6812641836'));
});
