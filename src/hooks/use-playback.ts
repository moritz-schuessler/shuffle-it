import {
  QueryClient,
  useIsMutating,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import { toast } from 'sonner';

import usePlaybackMode from '@/hooks/use-playback-mode';
import usePlaylist from '@/hooks/use-playlist';
import {
  playlistMutationKey,
  playlistMutationScope,
  useKnownPlaylist,
  writeToPlaylist,
} from '@/hooks/use-playlist-sync';
import { getQueueEntries, useQueue, useQueueActions } from '@/hooks/use-queue';
import useSelectedDevice from '@/hooks/use-selected-device';
import { formatCount } from '@/lib/format';
import { addToPlaybackQueue, startPlayback } from '@/lib/spotify-api/player';
import type { Playlist } from '@/lib/spotify-api/schemas';

interface PlaybackRequest {
  deviceId?: string;
  playlist?: Playlist;
  isReadOnly?: boolean;
}

class NoDeviceError extends Error {
  constructor() {
    super('Choose a device to play on.');
    this.name = 'NoDeviceError';
  }
}

// Play replaces the playlist with the whole queue, which is what the queue
// shows. A read-only playlist holds items the queue cannot show, so only the
// new entries are appended there. Playing the playlist as context lets
// Spotify show it as the source and keep playing tracks appended later.
const playPlaylist = async (
  queryClient: QueryClient,
  deviceId: string,
  playlist: Playlist,
  isReadOnly: boolean,
) => {
  const entries = getQueueEntries(queryClient);

  if (isReadOnly) {
    await writeToPlaylist(
      queryClient,
      playlist.id,
      entries.filter((entry) => !entry.synced),
      'append',
    );
  } else {
    await writeToPlaylist(queryClient, playlist.id, entries, 'replace');
  }

  await startPlayback(deviceId, {
    context_uri: playlist.uri,
    offset: { position: 0 },
  });
};

const appendToPlaylist = async (
  queryClient: QueryClient,
  playlist: Playlist,
) => {
  const newEntries = getQueueEntries(queryClient).filter(
    (entry) => !entry.synced,
  );

  await writeToPlaylist(queryClient, playlist.id, newEntries, 'append');

  return newEntries.length;
};

// The Spotify queue takes one track per request; sequential requests keep
// the order.
const queueTracks = async (deviceId: string, uris: string[]) => {
  for (const uri of uris) {
    await addToPlaybackQueue(deviceId, uri);
  }
};

const usePlayback = () => {
  const queryClient = useQueryClient();
  const { entries } = useQueue();
  const { clear } = useQueueActions();
  const { mode } = usePlaybackMode();
  const { data: loadedPlaylist } = usePlaylist({
    enabled: mode === 'playlist',
  });
  const { data: deviceId } = useSelectedDevice();
  const isSyncing = useIsMutating({ mutationKey: playlistMutationKey }) > 0;

  const playlist = mode === 'playlist' ? loadedPlaylist : undefined;
  const known = useKnownPlaylist(playlist?.id);

  // In playlist mode the queue mirrors the playlist and stays; in direct
  // mode it is used up.
  const play = useMutation({
    mutationKey: playlistMutationKey,
    scope: playlistMutationScope,
    mutationFn: async ({
      deviceId,
      playlist,
      isReadOnly = false,
    }: PlaybackRequest) => {
      if (!deviceId) {
        throw new NoDeviceError();
      }

      if (playlist) {
        await playPlaylist(queryClient, deviceId, playlist, isReadOnly);
        return;
      }

      await startPlayback(deviceId, {
        uris: getQueueEntries(queryClient).map((entry) => entry.uri),
      });
      clear();
    },
    onSuccess: (_, { playlist }) => {
      toast.success(playlist ? `Playing “${playlist.name}”` : 'Playing queue');
    },
    onError: (error) => {
      if (error instanceof NoDeviceError) {
        toast.error(error.message);
      }
    },
  });

  // Adds to what is already playing without restarting it: the end of the
  // playlist in playlist mode, the Spotify queue in direct mode.
  const append = useMutation({
    mutationKey: playlistMutationKey,
    scope: playlistMutationScope,
    mutationFn: async ({ deviceId, playlist }: PlaybackRequest) => {
      if (playlist) {
        return appendToPlaylist(queryClient, playlist);
      }

      if (!deviceId) {
        throw new NoDeviceError();
      }

      const uris = getQueueEntries(queryClient).map((entry) => entry.uri);

      await queueTracks(deviceId, uris);
      clear();

      return uris.length;
    },
    onError: (error) => {
      if (error instanceof NoDeviceError) {
        toast.error(error.message);
      }
    },
    onSuccess: (trackCount, { playlist }) => {
      const tracks = formatCount(trackCount, 'track');

      toast.success(
        playlist
          ? `Added ${tracks} to “${playlist.name}”`
          : `Added ${tracks} to your Spotify queue`,
      );
    },
  });

  const hasNewEntries = entries.some((entry) => !entry.synced);
  // In playlist mode the app must have read the playlist once, otherwise it
  // would write without knowing what is there.
  const hasTarget = mode === 'direct' || (playlist !== undefined && !!known);
  const canPlay =
    !isSyncing && hasTarget && Boolean(deviceId) && entries.length > 0;
  const canAppend =
    !isSyncing &&
    (playlist
      ? !!known && hasNewEntries
      : Boolean(deviceId) && entries.length > 0);

  return {
    mode,
    canPlay,
    canAppend,
    play: () =>
      play.mutate({
        deviceId: deviceId ?? undefined,
        playlist,
        isReadOnly: known?.isReadOnly,
      }),
    append: () => append.mutate({ deviceId: deviceId ?? undefined, playlist }),
  };
};

export default usePlayback;
