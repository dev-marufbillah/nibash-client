import { NextResponse, type NextRequest } from "next/server";

/**
 * Real HTTP 404 for unknown property URLs.
 *
 * Property detail pages are Partially Prerendered (Cache Components):
 * the static shell is flushed with status 200 before `notFound()` runs,
 * so the page-level not-found UI streams in with a 200 status. For full
 * document loads this middleware checks the public API first and returns
 * a branded 404 directly. Client-side (RSC/prefetch) navigations pass
 * through and keep using the page-level not-found UI.
 */

const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api").replace(
  /\/+$/,
  "",
);

function notFoundHtml(): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Page not found | Nibash Estates</title>
<link rel="icon" href="/favicon.svg" />
<style>
  body { margin: 0; background: #f6f1e8; color: #101613; font-family: Manrope, system-ui, sans-serif; }
  .wrap { max-width: 1400px; margin: 0 auto; padding: 160px 20px; text-align: center; }
  .eyebrow { font-size: 11px; font-weight: 600; letter-spacing: 0.3em; color: #b08d57; text-transform: uppercase; }
  h1 { margin: 16px 0 0; font-family: Georgia, 'Times New Roman', serif; font-size: 44px; font-weight: 300; letter-spacing: 0.04em; text-transform: uppercase; }
  p { margin: 16px auto 0; max-width: 28rem; line-height: 1.6; color: rgba(16,22,19,0.65); }
  .actions { margin-top: 40px; display: flex; flex-wrap: wrap; gap: 12px; justify-content: center; }
  a.btn { display: inline-block; padding: 12px 28px; font-size: 11px; font-weight: 600; letter-spacing: 0.28em; text-transform: uppercase; text-decoration: none; }
  a.primary { background: #101613; color: #f6f1e8; }
  a.secondary { border: 1px solid rgba(16,22,19,0.25); color: #101613; }
</style>
</head>
<body>
  <main class="wrap">
    <p class="eyebrow">404</p>
    <h1>Property not found</h1>
    <p>This property may have moved, or it is no longer published.</p>
    <div class="actions">
      <a class="btn primary" href="/properties">Browse properties</a>
      <a class="btn secondary" href="/">Back to home</a>
    </div>
  </main>
</body>
</html>`;
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const match = pathname.match(/^\/properties\/([^/]+)\/([^/]+)\/?$/);
  if (!match) return NextResponse.next();

  // Let client-side RSC/prefetch navigations use the page-level not-found UI.
  const isRsc =
    req.headers.get("rsc") !== null ||
    req.headers.get("next-router-prefetch") !== null ||
    req.nextUrl.searchParams.has("_rsc");
  if (isRsc) return NextResponse.next();

  const [, category, id] = match;
  try {
    const res = await fetch(
      `${API_URL}/properties/${encodeURIComponent(category)}/${encodeURIComponent(id)}`,
      { headers: { accept: "application/json" } },
    );
    if (res.ok) return NextResponse.next();
    if (res.status !== 404) return NextResponse.next();
  } catch {
    // API unreachable: let the page render its graceful fallback.
    return NextResponse.next();
  }

  return new NextResponse(notFoundHtml(), {
    status: 404,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

export const config = {
  matcher: ["/properties/:category/:id"],
};
