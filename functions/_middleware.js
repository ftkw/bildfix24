// Redirect the legacy Pages subdomain to the custom domain.
// Cloudflare Pages serves the same build on both hostnames; without this,
// pages.dev stays crawlable and shows up as a second site in analytics.
const CANONICAL_HOST = 'bildfix24.de';
const LEGACY_HOST = 'bildfix24.pages.dev';

export async function onRequest(context) {
  const url = new URL(context.request.url);

  if (url.hostname === LEGACY_HOST) {
    url.protocol = 'https:';
    url.hostname = CANONICAL_HOST;
    return Response.redirect(url.toString(), 301);
  }

  return context.next();
}
