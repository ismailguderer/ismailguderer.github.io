import { getCollection } from 'astro:content';

// newest first; within a month by file name
export async function getNews() {
  const posts = await getCollection('news');
  return posts.sort((a, b) => b.data.date.localeCompare(a.data.date) || b.id.localeCompare(a.id));
}
