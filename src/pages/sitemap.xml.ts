import type { APIRoute } from 'astro';
import { getDict, site } from '../lib/i18n';

const paths = ['/', '/services/', '/packages/', '/about/', '/contact/', ...getDict('ar').services.items.map((s) => `/services/${s.id}/`)];

export const GET: APIRoute = () => {
  const url = (p: string) => new URL(p, site.domain).href;
  const entries = paths.flatMap((p) =>
    [p, `/en${p}`].map(
      (loc) => `  <url>
    <loc>${url(loc)}</loc>
    <xhtml:link rel="alternate" hreflang="ar" href="${url(p)}"/>
    <xhtml:link rel="alternate" hreflang="en" href="${url(`/en${p}`)}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${url(p)}"/>
  </url>`,
    ),
  );
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join('\n')}
</urlset>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
