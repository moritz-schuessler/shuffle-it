import SegmentedControl from '@/components/ui/segmented-control';
import usePlaybackMode from '@/hooks/use-playback-mode';
import usePlaylist from '@/hooks/use-playlist';

const modeOptions = [
  { value: 'direct', label: 'Direct' },
  { value: 'playlist', label: 'Playlist' },
] as const;

const PlaylistStatus = () => {
  const { data: playlist, error, status } = usePlaylist({ enabled: true });

  if (status === 'pending') {
    return <span>Preparing playlist...</span>;
  }

  if (status === 'error') {
    return <span>Playlist unavailable: {error.message}</span>;
  }

  return (
    <a
      href={playlist.external_urls.spotify}
      target='_blank'
      rel='noreferrer'
      className='truncate underline-offset-2 hover:underline'
    >
      Playlist “{playlist.name}”
    </a>
  );
};

const PlaybackMode = () => {
  const { mode, setMode } = usePlaybackMode();

  return (
    <div className='flex flex-wrap items-center justify-between gap-half text-sm text-foreground-200'>
      <SegmentedControl
        options={modeOptions}
        value={mode}
        onValueChange={setMode}
        aria-label='Playback mode'
      />
      {mode === 'playlist' && <PlaylistStatus />}
    </div>
  );
};

export default PlaybackMode;
