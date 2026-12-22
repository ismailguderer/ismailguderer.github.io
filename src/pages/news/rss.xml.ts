import type { APIContext } from 'astro';
import { getNews } from '../../lib/news';
import { cv } from '../../lib/cv';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// "YYYY-MM" or "YYYY" to an RFC 822 date on the first of the month
const rfc822 = (d: string) => {
  const [y, m = '01'] = d.split('-');
  return new Date(Date.UTC(Number(y), Number(m) - 1, 1)).toUTCString();
};

export async function GET(context: APIContext) {
  const site = context.site!;
  const posts = await getNews();
  const items = posts.map((p) => {
    const link = new URL(`/news/${p.id}/`, site).href;
    return `    <item>
      <title>${esc(p.data.title)}</title>
      <link>${link}</link>
      <guid>${link}</guid>
      <pubDate>${rfc822(p.data.date)}</pubDate>
      <description>${esc(p.data.summary)}</description>
    </item>`;
  }).join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>News | ${esc(cv.person.name)}</title>
    <link>${new URL('/news/', site).href}</link>
    <description>Papers, talks and other news from ${esc(cv.person.name)}.</description>
    <language>en</language>
${items}
  </channel>
</rss>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
