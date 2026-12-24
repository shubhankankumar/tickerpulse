// workers.dev answers plain http:// without redirecting, so send those visits to https.
// Local `wrangler dev` runs on http and is left alone.
export function httpsRedirect(req) {
  const url = new URL(req.url);
  if (url.protocol !== 'http:' || url.hostname === 'localhost' || url.hostname === '127.0.0.1') return null;
  url.protocol = 'https:';
  url.port = '';
  return Response.redirect(url.href, 301);
}
