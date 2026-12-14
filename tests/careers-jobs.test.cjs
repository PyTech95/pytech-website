// Careers roles are managed in Admin → Jobs. These tests cover the apply endpoint's role check.
// Run from the repository root: node --test tests/careers-jobs.test.cjs
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const source = fs.readFileSync('frontend/app/api/[[...path]]/route.js', 'utf8');
const routes = source.slice(source.indexOf('    // ---- Careers:'), source.indexOf('    // ---- Email settings'));
const run = new Function('request', 'db', 'isAdmin', 'uuidv4', 'handleCORS', 'NextResponse', 'listContent', `return (async()=>{const route=request.nextUrl.pathname.slice(4);const method=request.method;${routes}})()`);

// listContent('jobs') only ever returns roles that are enabled, so a disabled or deleted role is simply absent.
const ENABLED = [{ slug: 'frontend-developer', title: 'Frontend Developer' }];
function harness(enabled = ENABLED) {
  const rows = []; const asked = [];
  const collection = { insertOne: async (row) => rows.push(row), findOne: async () => null, updateOne: async () => ({ matchedCount: 0 }) };
  const apply = (body) => run(
    { method: 'POST', nextUrl: new URL('http://localhost/api/careers/apply'), formData: async () => new Map(Object.entries(body)) },
    { collection: () => collection }, () => false, () => 'candidate-1', (r) => r,
    { json: (data, options) => ({ body: data, status: options?.status || 200 }) },
    async (type) => { asked.push(type); return enabled; },
  );
  return { rows, asked, apply };
}
const candidate = { name: 'Candidate', email: 'a@example.com', currentLocation: 'Gurugram' };

test('an enabled role accepts applications and stores the role title from the job, not the form', async () => {
  const h = harness();
  const res = await h.apply({ ...candidate, roleSlug: 'frontend-developer', role: 'Something else' });
  assert.equal(res.status, 200);
  assert.equal(h.rows.length, 1);
  assert.equal(h.rows[0].role, 'Frontend Developer');
  assert.equal(h.rows[0].roleSlug, 'frontend-developer');
});

test('a disabled or deleted role refuses applications and saves nothing', async () => {
  const h = harness();
  const res = await h.apply({ ...candidate, roleSlug: 'hr-executive', role: 'HR Executive' });
  assert.equal(res.status, 409);
  assert.match(res.body.error, /no longer accepting applications/);
  assert.equal(h.rows.length, 0);
});

test('with every role disabled, only the general application still works', async () => {
  const h = harness([]);
  assert.equal((await h.apply({ ...candidate, roleSlug: 'frontend-developer' })).status, 409);
  const res = await h.apply({ ...candidate, roleSlug: 'general', role: 'General application' });
  assert.equal(res.status, 200);
  assert.equal(h.rows.length, 1);
  assert.equal(h.rows[0].role, 'General application');
  assert.deepEqual(h.asked, ['jobs'], 'general applications do not need a role lookup');
});

test('required fields are still checked before the role', async () => {
  const h = harness();
  assert.equal((await h.apply({ name: 'Candidate', email: 'a@example.com', currentLocation: '', roleSlug: 'hr-executive' })).status, 400);
  assert.equal(h.rows.length, 0);
});
