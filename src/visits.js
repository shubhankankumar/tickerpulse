// Server-side visitor count: nothing is sent to the browser, so the page and its CSP are unchanged.
// Visitor id = first 16 hex of SHA-256(SALT + IP + User-Agent): not reversible without the SALT secret,
// and the raw IP is never stored. No SALT secret or no VISITS binding: nothing is recorded.
// Runs after the response via waitUntil and swallows every error, so it can never break or slow a request.
export function countVisit(req, env, ctx) {
  if (!env?.VISITS || !env.SALT || !ctx || req.headers.get('sec-fetch-dest') !== 'document') return;
  ctx.waitUntil((async () => {
    try {
      const raw = env.SALT + '|' + (req.headers.get('cf-connecting-ip') ?? '') + '|' + (req.headers.get('user-agent') ?? '');
      const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw)));
      const id = [...hash.slice(0, 8)].map((b) => b.toString(16).padStart(2, '0')).join('');
      env.VISITS.writeDataPoint({ indexes: [id], blobs: [req.cf?.country ?? ''] });
    } catch {}
  })());
}
