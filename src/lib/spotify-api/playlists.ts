import spotifyRequest from '@/lib/spotify-api/client';
import {
  playlistSchema,
  playlistsPageSchema,
  snapshotSchema,
  userSchema,
} from '@/lib/spotify-api/schemas';

const maxItemsPerRequest = 100;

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

const chunk = <Item>(items: Item[], size: number) =>
  Array.from({ length: Math.ceil(items.length / size) }, (_, index) =>
    items.slice(index * size, (index + 1) * size),
  );

const playlistItemsPath = (playlistId: string) =>
  `/playlists/${encodeURIComponent(playlistId)}/items`;

// Spotify takes at most 100 items per request; sequential requests keep the
// order.
export const appendPlaylistItems = async (
  playlistId: string,
  uris: string[],
) => {
  for (const items of chunk(uris, maxItemsPerRequest)) {
    await spotifyRequest(playlistItemsPath(playlistId), {
      method: 'POST',
      body: { uris: items },
      schema: snapshotSchema,
    });
  }
};

export const replacePlaylistItems = async (
  playlistId: string,
  uris: string[],
) => {
  await spotifyRequest(playlistItemsPath(playlistId), {
    method: 'PUT',
    body: { uris: uris.slice(0, maxItemsPerRequest) },
    schema: snapshotSchema,
  });

  await appendPlaylistItems(playlistId, uris.slice(maxItemsPerRequest));
};
