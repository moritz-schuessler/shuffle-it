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

export const albumSchema = z.object({
  id: z.string(),
  name: z.string(),
  uri: z.string(),
  album_type: z.string(),
  total_tracks: z.number(),
  images: z.array(imageSchema),
  artists: z.array(artistSchema),
  tracks: z.object({
    items: z.array(trackSchema),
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
  snapshot_id: z.string(),
  owner: z.object({ id: z.string() }),
  external_urls: z.object({ spotify: z.string() }),
});

export const playlistsPageSchema = z.object({
  next: z.string().nullable(),
  items: z.array(playlistSchema.nullable()),
});

export const snapshotSchema = z.object({
  snapshot_id: z.string(),
});

export const errorResponseSchema = z.object({
  error: z.object({
    status: z.number(),
    message: z.string(),
  }),
});

export type Album = z.infer<typeof albumSchema>;
export type Device = z.infer<typeof devicesSchema>['devices'][number];
export type Playlist = z.infer<typeof playlistSchema>;
