import { useIsMutating } from '@tanstack/react-query';
import { Radio } from '@base-ui/react/radio';
import { RadioGroup } from '@base-ui/react/radio-group';
import { CheckIcon } from '@radix-ui/react-icons';

import DeviceIcon from '@/assets/icons/device-icon';
import OpenPlaylistLink from '@/components/open-playlist-link';
import { buttonVariants } from '@/components/ui/button';
import { Drawer, DrawerClose, DrawerSheet } from '@/components/ui/drawer';
import useDevices from '@/hooks/use-devices';
import usePlaybackMode, { PlaybackMode } from '@/hooks/use-playback-mode';
import usePlaylist from '@/hooks/use-playlist';
import {
  playlistMutationKey,
  useKnownPlaylist,
} from '@/hooks/use-playlist-sync';
import useSelectedDevice, {
  useSelectDevice,
} from '@/hooks/use-selected-device';

const PlaylistStatus = () => {
  const { data: playlist, error, status } = usePlaylist({ enabled: true });
  const isReadOnly = useKnownPlaylist(playlist?.id)?.isReadOnly ?? false;

  return (
    <div className='flex items-center justify-between gap-3 rounded-xl bg-surface p-3.5'>
      <div className='flex min-w-0 flex-col gap-0.5 text-[13px]'>
        {status === 'pending' && (
          <span className='text-muted'>Preparing playlist...</span>
        )}
        {status === 'error' && (
          <span className='text-muted'>
            Playlist unavailable: {error.message}
          </span>
        )}
        {status === 'success' && (
          <>
            <span className='truncate font-medium'>“{playlist.name}”</span>
            <span className='text-muted'>
              {isReadOnly
                ? 'Contains local files or episodes, so changes here are not synced back.'
                : 'Kept in sync with your queue.'}
            </span>
          </>
        )}
      </div>
      <OpenPlaylistLink label='Open' />
    </div>
  );
};

interface ModeOptionProps {
  value: PlaybackMode;
  title: string;
  description: string;
}

const ModeOption = ({ value, title, description }: ModeOptionProps) => (
  <Radio.Root
    value={value}
    className='flex items-start gap-3 rounded-[14px] border border-chip bg-surface p-3.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-faint data-checked:border-foreground data-checked:bg-field data-disabled:opacity-50'
  >
    <span
      aria-hidden
      className='mt-px size-[18px] shrink-0 rounded-full border-2 border-faint in-data-checked:border-[5px] in-data-checked:border-foreground'
    />
    <span className='flex flex-1 flex-col gap-1'>
      <span className='text-[15px] font-semibold'>{title}</span>
      <span className='text-[13px] leading-snug text-muted'>{description}</span>
    </span>
  </Radio.Root>
);

const DeviceList = () => {
  const { data: devices, isFetching, refetch } = useDevices();
  const { data: selectedDevice } = useSelectedDevice();
  const selectDevice = useSelectDevice();

  if (devices.length === 0) {
    return (
      <div className='flex flex-col items-start gap-2 rounded-xl bg-surface p-3.5 text-sm text-muted'>
        No devices found. Open Spotify on one of your devices.
        <button
          type='button'
          onClick={() => refetch()}
          disabled={isFetching}
          className={buttonVariants({ variant: 'outline', size: 'sm' })}
        >
          {isFetching ? 'Searching...' : 'Search again'}
        </button>
      </div>
    );
  }

  return (
    <RadioGroup
      value={selectedDevice ?? ''}
      onValueChange={(value) => selectDevice(value as string)}
      aria-label='Device'
      className='flex flex-col gap-1'
    >
      {devices.map((device) => (
        <Radio.Root
          key={device.id}
          value={device.id}
          className='flex h-13 items-center gap-3 rounded-xl bg-surface px-3 text-left outline-none hover:bg-field focus-visible:ring-2 focus-visible:ring-faint'
        >
          <DeviceIcon className='size-[18px] text-muted' />
          <span className='flex min-w-0 flex-1 flex-col'>
            <span className='truncate text-[15px]'>{device.name}</span>
            <span className='text-xs text-muted'>{device.type}</span>
          </span>
          <Radio.Indicator>
            <CheckIcon className='size-5' />
          </Radio.Indicator>
        </Radio.Root>
      ))}
    </RadioGroup>
  );
};

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const PlaybackSheet = ({ open, onOpenChange }: Props) => {
  const { mode, setMode } = usePlaybackMode();
  // Switching mode mid-write would leave the queue and the playlist apart.
  const isSyncing = useIsMutating({ mutationKey: playlistMutationKey }) > 0;

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerSheet title='Playback'>
        <div className='flex min-h-0 flex-col gap-3.5 overflow-y-auto'>
          <span className='text-[13px] text-muted'>Mode</span>
          <RadioGroup
            value={mode}
            onValueChange={(value) => setMode(value as PlaybackMode)}
            disabled={isSyncing}
            aria-label='Playback mode'
            className='flex flex-col gap-2'
          >
            <ModeOption
              value='direct'
              title='Direct'
              description='No setup. Spotify plays the tracks without an album or playlist as source.'
            />
            <ModeOption
              value='playlist'
              title='Playlist'
              description='Plays from a private playlist “Shuffle-it” in your library. Every device shows the source and what is next.'
            />
          </RadioGroup>
          {mode === 'playlist' && <PlaylistStatus />}
          <span className='pt-1 text-[13px] text-muted'>Device</span>
          <DeviceList />
        </div>
        <DrawerClose
          className={buttonVariants({
            variant: 'primary',
            size: 'lg',
            shape: 'pill',
            className: 'mt-1 w-full',
          })}
        >
          Done
        </DrawerClose>
      </DrawerSheet>
    </Drawer>
  );
};

export default PlaybackSheet;
