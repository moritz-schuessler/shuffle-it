import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';

import { useQueue, useQueueActions } from '@/hooks/use-queue';
import usePlaybackMode from '@/hooks/use-playback-mode';
import usePlaylist from '@/hooks/use-playlist';
import useSelectedDevice from '@/hooks/use-selected-device';
import { formatCount } from '@/lib/format';
import { addToPlaybackQueue, startPlayback } from '@/lib/spotify-api/player';
import {
  appendPlaylistItems,
  replacePlaylistItems,
} from '@/lib/spotify-api/playlists';
import type { Playlist } from '@/lib/spotify-api/schemas';

interface PlaybackRequest {
  deviceId: string;
  uris: string[];
  playlist?: Playlist;
}

// Playing the playlist as context lets Spotify show it as the source and
// keep playing tracks that are added to it later.
const playPlaylist = async (
  deviceId: string,
  playlist: Playlist,
  uris: string[],
) => {
  await replacePlaylistItems(playlist.id, uris);
  await startPlayback(deviceId, {
    context_uri: playlist.uri,
    offset: { position: 0 },
  });
};

// The Spotify queue takes one track per request; sequential requests keep
// the order.
const queueTracks = async (deviceId: string, uris: string[]) => {
  for (const uri of uris) {
    await addToPlaybackQueue(deviceId, uri);
  }
};

const usePlayback = () => {
  const { entries } = useQueue();
  const { clear } = useQueueActions();
  const { mode } = usePlaybackMode();
  const { data: playlist } = usePlaylist({ enabled: mode === 'playlist' });
  const { data: deviceId } = useSelectedDevice();

  const play = useMutation({
    mutationFn: ({ deviceId, uris, playlist }: PlaybackRequest) =>
      playlist
        ? playPlaylist(deviceId, playlist, uris)
        : startPlayback(deviceId, { uris }),
    onSuccess: (_, { playlist }) => {
      toast.success(playlist ? `Playing “${playlist.name}”` : 'Playing queue');
      clear();
    },
  });

  // Adds to what is already playing without restarting it: the Spotify queue
  // in direct mode, the end of the playlist in playlist mode.
  const append = useMutation({
    mutationFn: ({ deviceId, uris, playlist }: PlaybackRequest) =>
      playlist
        ? appendPlaylistItems(playlist.id, uris)
        : queueTracks(deviceId, uris),
    onSuccess: (_, { uris, playlist }) => {
      const tracks = formatCount(uris.length, 'track');

      toast.success(
        playlist
          ? `Added ${tracks} to “${playlist.name}”`
          : `Added ${tracks} to your Spotify queue`,
      );
      clear();
    },
  });

  const uris = entries.map((entry) => entry.uri);
  const isBusy = play.isPending || append.isPending;
  const request =
    deviceId && uris.length > 0 && (mode === 'direct' || playlist)
      ? { deviceId, uris, playlist: mode === 'playlist' ? playlist : undefined }
      : null;

  return {
    mode,
    canPlay: request !== null && !isBusy,
    play: () => request && play.mutate(request),
    append: () => request && append.mutate(request),
  };
};

export default usePlayback;
