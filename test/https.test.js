import { test } from 'node:test';
import assert from 'node:assert/strict';
import { httpsRedirect } from '../src/https.js';

const go = (url) => httpsRedirect(new Request(url));

test('plain http is redirected to the same https URL', () => {
  const r = go('http://x.test/a?b=1&c=%20d');
  assert.equal(r.status, 301);
  assert.equal(r.headers.get('location'), 'https://x.test/a?b=1&c=%20d');
  assert.equal(go('http://x.test:8080/').headers.get('location'), 'https://x.test/');
  assert.ok(go('http://localhost.evil.test/'));
});

test('https and local dev are left alone', () => {
  for (const u of ['https://x.test/', 'http://localhost:8787/', 'http://127.0.0.1:8787/']) assert.equal(go(u), null, u);
});
