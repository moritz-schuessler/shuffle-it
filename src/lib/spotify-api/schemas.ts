import { z } from 'zod';

// Only the fields the app uses; zod strips everything else.

const imageSchema = z.object({
  url: z.string(),
});

const artistSchema = z.object({
  id: z.string(),
  name: z.string(),
});

const trackSchema = z.object({
  uri: z.string(),
  duration_ms: z.number(),
});

const albumInfoSchema = z.object({
  id: z.string(),
  name: z.string(),
  uri: z.string(),
  album_type: z.string(),
  total_tracks: z.number(),
  images: z.array(imageSchema),
  artists: z.array(artistSchema),
});

export const albumTrackSchema = z.object({
  uri: z.string(),
  name: z.string(),
  track_number: z.number(),
  disc_number: z.number(),
  duration_ms: z.number(),
});

// Saved albums include their first 50 tracks; `next` is set when there are
// more.
export const albumSchema = albumInfoSchema.extend({
  tracks: z.object({
    next: z.string().nullable(),
    items: z.array(albumTrackSchema),
  }),
});

export const savedAlbumsPageSchema = z.object({
  limit: z.number(),
  offset: z.number(),
  next: z.string().nullable(),
  total: z.number(),
  // Spotify returns null for saved albums that are no longer available.
  items: z.array(z.object({ album: albumSchema }).nullable()),
});

export const devicesSchema = z.object({
  devices: z.array(
    z.object({
      id: z.string().nullable(),
      is_active: z.boolean(),
      name: z.string(),
      type: z.string(),
    }),
  ),
});

export const userSchema = z.object({
  id: z.string(),
});

export const playlistSchema = z.object({
  id: z.string(),
  name: z.string(),
  uri: z.string(),
  description: z.string().nullable(),
  owner: z.object({ id: z.string() }),
  external_urls: z.object({ spotify: z.string() }),
});

export const playlistsPageSchema = z.object({
  next: z.string().nullable(),
  items: z.array(playlistSchema.nullable()),
});

export const playlistTrackSchema = trackSchema.extend({
  album: albumInfoSchema,
});

// Entries stay unparsed here: playlists can also hold episodes and local
// files, which the app cannot show. The Feb 2026 API renamed `track` to
// `item`; both are accepted.
export const playlistItemsPageSchema = z.object({
  next: z.string().nullable(),
  items: z.array(
    z.object({
      is_local: z.boolean().optional(),
      item: z.unknown().optional(),
      track: z.unknown().optional(),
    }),
  ),
});

export const albumTracksPageSchema = z.object({
  next: z.string().nullable(),
  items: z.array(albumTrackSchema),
});

export const errorResponseSchema = z.object({
  error: z.object({
    status: z.number(),
    message: z.string(),
  }),
});

export type Album = z.infer<typeof albumSchema>;
export type Device = z.infer<typeof devicesSchema>['devices'][number];
export type AlbumInfo = z.infer<typeof albumInfoSchema>;
export type AlbumTrack = z.infer<typeof albumTrackSchema>;
export type Playlist = z.infer<typeof playlistSchema>;
export type PlaylistTrack = z.infer<typeof playlistTrackSchema>;
