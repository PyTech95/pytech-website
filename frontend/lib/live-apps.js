// Store-app helpers shared by the API (seeding) and the site.
// Pure functions + a seeding step that receives the db, so this file has no server-only imports.
import { LIVE_APPS } from './data';

// The same app can be linked in different ways (?id=…&hl=en, /in/app/name/id123, /app/id123).
// Compare by the Play package name or the App Store "id123" part.
export const storeKey = (url) => {
  try {
    const u = new URL(url);
    return (u.searchParams.get('id') || u.pathname.split('/').filter(Boolean).pop() || url).toLowerCase();
  } catch { return String(url).toLowerCase(); }
};
export const storeKeys = (app) => [app?.playStoreUrl, app?.appStoreUrl].filter(Boolean).map(storeKey);
export const isStoreApp = (p) => !!(p?.playStoreUrl || p?.appStoreUrl);

export const APPS_SEED_ID = 'apps_seed_v1';

// One-time: copy LIVE_APPS into the projects collection so every app can be edited or deleted in
// Admin → Projects. Runs until the settings flag exists; a project that already has one of the app's
// store links is left alone (no duplicate). Upserts by a fixed id, so running twice adds nothing.
export async function seedLiveApps(db) {
  const settings = db.collection('settings');
  if (await settings.findOne({ _id: APPS_SEED_ID })) return 0;
  const col = db.collection('projects');
  const existing = await col.find({}, { projection: { _id: 0, playStoreUrl: 1, appStoreUrl: 1 } }).toArray();
  const taken = new Set(existing.flatMap(storeKeys));
  const now = Date.now();
  let added = 0;
  for (const [i, a] of LIVE_APPS.entries()) {
    if (storeKeys(a).some((k) => taken.has(k))) continue;
    const id = `seed-${a.id}`;
    const res = await col.updateOne({ id }, {
      $setOnInsert: {
        id, name: a.name, url: '', playStoreUrl: a.playStoreUrl || '', appStoreUrl: a.appStoreUrl || '',
        client: '', category: a.category || '', serviceSlug: 'mobile-apps', deliveryTime: '', challenges: '',
        description: a.description || '', tech: [], image: a.image || '', featured: false, order: 0,
        createdAt: new Date(now - i * 1000),
      },
    }, { upsert: true });
    if (res?.upsertedCount) added += 1;
  }
  await settings.updateOne({ _id: APPS_SEED_ID }, { $set: { at: new Date(), added } }, { upsert: true });
  return added;
}
