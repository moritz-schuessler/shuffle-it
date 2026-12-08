import spotifyRequest from '@/lib/spotify-api/client';
import {
  playlistSchema,
  playlistsPageSchema,
  userSchema,
} from '@/lib/spotify-api/schemas';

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
