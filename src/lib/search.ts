import type { Album } from '@/lib/spotify-api/schemas';

const normalize = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase();

// Every word of the query has to appear somewhere in the album name or its
// artists, in any order.
export const matchesAlbumQuery = (album: Album, query: string) => {
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  const haystack = normalize(
    [album.name, ...album.artists.map((artist) => artist.name)].join(' '),
  );

  return terms.every((term) => haystack.includes(term));
};
