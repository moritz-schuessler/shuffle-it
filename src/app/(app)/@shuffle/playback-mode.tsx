import { useIsMutating } from '@tanstack/react-query';

import SegmentedControl from '@/components/ui/segmented-control';
import usePlaybackMode from '@/hooks/use-playback-mode';
import usePlaylist from '@/hooks/use-playlist';
import {
  playlistMutationKey,
  useKnownPlaylist,
} from '@/hooks/use-playlist-sync';

const modeOptions = [
  { value: 'direct', label: 'Direct' },
  { value: 'playlist', label: 'Playlist' },
] as const;

const PlaylistStatus = () => {
  const { data: playlist, error, status } = usePlaylist({ enabled: true });
  const isReadOnly = useKnownPlaylist(playlist?.id)?.isReadOnly ?? false;

  if (status === 'pending') {
    return <span>Preparing playlist...</span>;
  }

  if (status === 'error') {
    return <span>Playlist unavailable: {error.message}</span>;
  }

  return (
    <span className='flex min-w-0 flex-col items-end'>
      <a
        href={playlist.external_urls.spotify}
        target='_blank'
        rel='noreferrer'
        className='truncate underline-offset-2 hover:underline'
      >
        Playlist “{playlist.name}”
      </a>
      {isReadOnly && (
        <span className='text-xs'>
          Contains local files or episodes, so changes here are not synced back.
        </span>
      )}
    </span>
  );
};

const PlaybackMode = () => {
  const { mode, setMode } = usePlaybackMode();
  // Switching mode mid-write would leave the queue and the playlist apart.
  const isSyncing = useIsMutating({ mutationKey: playlistMutationKey }) > 0;

  return (
    <div className='flex flex-wrap items-center justify-between gap-half text-sm text-foreground-200'>
      <SegmentedControl
        options={modeOptions}
        value={mode}
        onValueChange={setMode}
        disabled={isSyncing}
        aria-label='Playback mode'
      />
      {mode === 'playlist' && <PlaylistStatus />}
    </div>
  );
};

export default PlaybackMode;
