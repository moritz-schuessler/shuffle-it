import spotifyRequest from '@/lib/spotify-api/client';
import {
  playlistItemsPageSchema,
  playlistSchema,
  playlistsPageSchema,
  PlaylistTrack,
  playlistTrackSchema,
  userSchema,
} from '@/lib/spotify-api/schemas';

export const maxItemsPerRequest = 100;

export const getCurrentUser = () =>
  spotifyRequest('/me', { schema: userSchema });

export const getCurrentUserPlaylists = (offset: number) =>
  spotifyRequest('/me/playlists', {
    query: { offset, limit: 50 },
    schema: playlistsPageSchema,
  });

// `public: false` only keeps the playlist off the user's profile; the Spotify
// app may still label it public, and the API cannot change that label.
export const createUnlistedPlaylist = (playlist: {
  name: string;
  description: string;
}) =>
  spotifyRequest('/me/playlists', {
    method: 'POST',
    body: { ...playlist, public: false },
    schema: playlistSchema,
  });

export const chunk = <Item>(items: Item[], size: number) =>
  Array.from({ length: Math.ceil(items.length / size) }, (_, index) =>
    items.slice(index * size, (index + 1) * size),
  );

const playlistPath = (playlistId: string) =>
  `/playlists/${encodeURIComponent(playlistId)}`;

// Entries the app cannot show (local files, episodes) are left out and
// reported, so callers can avoid writing a list that would delete them.
export const getPlaylistTracks = async (playlistId: string) => {
  const tracks: PlaylistTrack[] = [];
  let hasUnsupportedItems = false;

  for (let offset = 0; ; offset += maxItemsPerRequest) {
    const page = await spotifyRequest(`${playlistPath(playlistId)}/items`, {
      query: {
        offset,
        limit: maxItemsPerRequest,
        additional_types: 'track,episode',
      },
      schema: playlistItemsPageSchema,
    });

    for (const { is_local, item, track } of page.items) {
      const parsed = playlistTrackSchema.safeParse(item ?? track);

      if (is_local || !parsed.success) {
        hasUnsupportedItems = true;
        continue;
      }

      tracks.push(parsed.data);
    }

    if (!page.next) {
      return { tracks, hasUnsupportedItems };
    }
  }
};

// Both take at most 100 URIs (Spotify's limit per request); callers chunk
// larger lists.
export const setPlaylistItems = (playlistId: string, uris: string[]) =>
  spotifyRequest(`${playlistPath(playlistId)}/items`, {
    method: 'PUT',
    body: { uris },
  });

export const addPlaylistItems = (playlistId: string, uris: string[]) =>
  spotifyRequest(`${playlistPath(playlistId)}/items`, {
    method: 'POST',
    body: { uris },
  });
