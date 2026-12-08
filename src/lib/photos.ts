// Albums by their newest photo, empty ones last, with the photos of each newest first; photos without a year are grouped as "Other".
import type { ImageMetadata } from 'astro';
import { albums as list } from '../data/photos';

const files = import.meta.glob<{ default: ImageMetadata }>('../assets/photography/*/*.jpg', { eager: true });
const year = (d = '') => d.slice(0, 4) || 'Other';
export const newestFirst = (a: string, b: string) => Number(a === 'Other') - Number(b === 'Other') || b.localeCompare(a);

// "2025-06" or "2025-06-14" reads Jun 2025; other text stays as written
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const when = (d = '') => /^\d{4}-\d{2}(-\d{2})?$/.test(d) ? `${months[Number(d.slice(5, 7)) - 1]} ${d.slice(0, 4)}` : d;

const newest = (a: (typeof list)[number]) => a.photos.map((p) => p.date || 'Other').toSorted(newestFirst)[0];

export const albums = list.toSorted((a, b) => Number(!a.photos.length) - Number(!b.photos.length) || newestFirst(newest(a) ?? 'Other', newest(b) ?? 'Other')).map((a) => {
  const photos = a.photos
    .toSorted((p, q) => newestFirst(p.date || 'Other', q.date || 'Other'))
    .map((p) => {
      const src = files[`../assets/photography/${a.id}/${p.file}.jpg`]?.default;
      if (!src) throw new Error(`photo not found: ${a.id}/${p.file}.jpg`);
      return { ...p, src, year: year(p.date), meta: [p.location, when(p.date)].filter(Boolean).join(' · ') };
    });
  const years = [...new Set(photos.map((p) => p.year))];
  const dated = years.filter((y) => y !== 'Other');
  const span = a.years ?? [...new Set([dated.at(-1), dated[0]])].filter(Boolean).join(' — ');
  const cover = a.cover ? photos.find((p) => p.file === a.cover) : photos[0];
  if (a.cover && !cover) throw new Error(`cover not found: ${a.id}/${a.cover}`);
  const { years: _, ...album } = a;
  return { ...album, photos, yearList: years, span, cover };
});
