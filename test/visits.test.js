import { test } from 'node:test';
import assert from 'node:assert/strict';
import { countVisit } from '../src/visits.js';

const req = (dest) => new Request('https://x.test/', { headers: { 'sec-fetch-dest': dest, 'cf-connecting-ip': '203.0.113.9', 'user-agent': 'ua' } });
const run = async (r, env) => { const p = []; countVisit(r, env, { waitUntil: (x) => p.push(x) }); await Promise.all(p); return p.length; };

test('records a salted, non-reversible id for page loads only', async () => {
  const pts = [];
  const env = { SALT: 's', VISITS: { writeDataPoint: (d) => pts.push(d) } };
  await run(req('document'), env);
  await run(req('script'), env);
  assert.equal(pts.length, 1);
  assert.match(pts[0].indexes[0], /^[0-9a-f]{16}$/);
  assert.ok(!JSON.stringify(pts).includes('203.0.113.9'));
});

test('records nothing and never throws when misconfigured or the write fails', async () => {
  assert.equal(await run(req('document'), {}), 0);
  assert.equal(await run(req('document'), { VISITS: { writeDataPoint() {} } }), 0); // no SALT
  countVisit(req('document'), { SALT: 's', VISITS: {} }, undefined); // no ctx
  await run(req('document'), { SALT: 's', VISITS: { writeDataPoint() { throw new Error('down'); } } });
});
