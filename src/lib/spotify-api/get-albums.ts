import spotifyRequest from '@/lib/spotify-api/client';
import { savedAlbumsPageSchema } from '@/lib/spotify-api/schemas';

const getAlbums = (offset: number, limit: number) =>
  spotifyRequest('/me/albums', {
    query: { offset, limit, locale: '*' },
    schema: savedAlbumsPageSchema,
  });

export default getAlbums;
