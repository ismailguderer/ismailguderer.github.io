import { cv } from './cv';
import { getNews } from './news';

type Paper = (typeof cv.publications)[number];

// the DOI of a paper, from its doi field or its link
export const doiOf = (p: { doi?: string | null; url?: string | null }) =>
  p.doi ?? (p.url?.match(/doi\.org\/(10\..+)$/i)?.[1] ?? null);

// the paper a post is about, matched on its doi field or the DOI in its link
export const paperAt = (post: { doi?: string; url?: string }) => {
  const doi = post.doi ?? (post.url && doiOf({ url: post.url }));
  return doi ? cv.publications.find((p) => doiOf(p)?.toLowerCase() === doi.toLowerCase()) : undefined;
};

// the news post that tells the story of each paper, by DOI
export async function storiesByDoi() {
  const stories = new Map<string, Awaited<ReturnType<typeof getNews>>[number]>();
  for (const post of await getNews()) {
    const doi = post.data.doi ?? (post.data.url && doiOf({ url: post.data.url }));
    if (doi) stories.set(doi.toLowerCase(), post);
  }
  return stories;
}

// a plain-text reference: authors (year). Title. Venue.
export const citation = (p: Paper) => ({
  authors: p.authors.length > 6 ? `${p.authors.slice(0, 5).join(', ')}, et al.` : p.authors.join(', '),
  year: p.year,
  title: p.title,
  venue: p.venue,
});

// splits an author into surname and initials
const nameParts = (a: string) => {
  const i = a.lastIndexOf(' ');
  return { surname: a.slice(0, i), initials: [...a.slice(i + 1)] };
};
const ascii = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i').replace(/İ/g, 'I').replace(/ş/g, 's').replace(/Ş/g, 'S').replace(/ğ/g, 'g').replace(/Ğ/g, 'G');

// splits the venue into journal, volume, issue and pages
const venueParts = (venue: string) => {
  const [journal, vol, pages] = venue.split(', ');
  const m = vol?.match(/^(\d+)(?:\((\d+)\))?$/);
  return { journal, volume: m?.[1], issue: m?.[2], pages: m ? pages : undefined };
};

export const bibtex = (p: Paper) => {
  const first = nameParts(p.authors[0]);
  const key = ascii(`${first.surname}${p.year}${p.title.split(' ')[0]}`).replace(/[^A-Za-z0-9]/g, '').toLowerCase();
  const { journal, volume, issue, pages } = venueParts(p.venue);
  const preprint = p.status === 'Preprint';
  const fields: [string, string | undefined][] = [
    ['title', `{${p.title}}`],
    ['author', p.authors.map((a) => { const n = nameParts(a); return `${n.surname}, ${n.initials.map((c) => `${c}.`).join(' ')}`; }).join(' and ')],
    [preprint ? 'howpublished' : 'journal', journal],
    ['volume', volume], ['number', issue], ['pages', pages?.replace('-', '--')],
    ['year', p.year], ['doi', doiOf(p) ?? undefined],
  ];
  const body = fields.filter(([, v]) => v).map(([k, v]) => `  ${k.padEnd(12)}= {${v}}`).join(',\n');
  return `@${preprint ? 'misc' : 'article'}{${key},\n${body}\n}`;
};

export const ris = (p: Paper) => {
  const { journal, volume, issue, pages } = venueParts(p.venue);
  const [start, end] = pages?.split('-') ?? [];
  const lines: [string, string | undefined][] = [
    ['TY', p.status === 'Preprint' ? 'UNPB' : 'JOUR'],
    ...p.authors.map((a): [string, string] => { const n = nameParts(a); return ['AU', `${n.surname}, ${n.initials.join('')}`]; }),
    ['TI', p.title], ['JO', journal], ['PY', p.year], ['VL', volume], ['IS', issue], ['SP', start], ['EP', end], ['DO', doiOf(p) ?? undefined],
  ];
  return [...lines.filter(([, v]) => v).map(([k, v]) => `${k}  - ${v}`), 'ER  - '].join('\n');
};
