import { queryOptions, useQuery } from '@tanstack/react-query';

import {
  createUnlistedPlaylist,
  getCurrentUser,
  getCurrentUserPlaylists,
} from '@/lib/spotify-api/playlists';
import type { Playlist } from '@/lib/spotify-api/schemas';
import { readStorage, writeStorage } from '@/lib/storage';

const playlistName = 'Shuffle-it';
const playlistDescription =
  'Queue from Shuffle-it. Changes here sync with the app.';
const playlistIdKey = 'shuffle-it-playlist-id';

// Without a database the playlist is recognised by the id this browser
// remembered, then by its description, then by its name. Spotify does not
// always return descriptions, so the name is the last resort.
const findPlaylist = async (userId: string, rememberedId: string | null) => {
  let byName: Playlist | null = null;

  for (let offset = 0; ; offset += 50) {
    const page = await getCurrentUserPlaylists(offset);

    for (const playlist of page.items) {
      if (!playlist || playlist.owner.id !== userId) {
        continue;
      }

      if (
        playlist.id === rememberedId ||
        playlist.description === playlistDescription
      ) {
        return playlist;
      }

      byName ??= playlist.name === playlistName ? playlist : null;
    }

    if (!page.next) {
      return byName;
    }
  }
};

const findOrCreatePlaylist = async () => {
  const user = await getCurrentUser();
  const playlist =
    (await findPlaylist(user.id, readStorage(playlistIdKey))) ??
    (await createUnlistedPlaylist({
      name: playlistName,
      description: playlistDescription,
    }));

  writeStorage(playlistIdKey, playlist.id);

  return playlist;
};

const playlistQueryOptions = queryOptions({
  queryKey: ['playlist'],
  queryFn: findOrCreatePlaylist,
  staleTime: Infinity,
});

const usePlaylist = ({ enabled }: { enabled: boolean }) =>
  useQuery({ ...playlistQueryOptions, enabled });

export default usePlaylist;
