import spotifyRequest from '@/lib/spotify-api/client';
import { AlbumTrack, albumTracksPageSchema } from '@/lib/spotify-api/schemas';

const pageSize = 50;

// All tracks of an album in album order; Spotify pages them by 50.
const getAlbumTracks = async (albumId: string) => {
  const tracks: AlbumTrack[] = [];

  for (let offset = 0; ; offset += pageSize) {
    const page = await spotifyRequest(
      `/albums/${encodeURIComponent(albumId)}/tracks`,
      { query: { offset, limit: pageSize }, schema: albumTracksPageSchema },
    );

    tracks.push(...page.items);

    if (!page.next) {
      return tracks;
    }
  }
};

export default getAlbumTracks;
