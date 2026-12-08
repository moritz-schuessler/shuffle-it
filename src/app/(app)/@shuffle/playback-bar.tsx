import { useState } from 'react';
import { ChevronDownIcon, PlayIcon } from '@radix-ui/react-icons';

import AppendIcon from '@/assets/icons/append-icon';
import DeviceIcon from '@/assets/icons/device-icon';
import PlaybackSheet from '@/app/(app)/@shuffle/playback-sheet';
import LibraryDrawer from '@/components/library/library-drawer';
import Button from '@/components/ui/button';
import useDevices from '@/hooks/use-devices';
import usePlayback from '@/hooks/use-playback';
import useSelectedDevice from '@/hooks/use-selected-device';

const pickerClass =
  'flex h-11 min-w-0 items-center gap-2 rounded-xl border border-chip bg-surface px-3 text-sm outline-none hover:border-faint focus-visible:ring-2 focus-visible:ring-faint sm:bg-background';

// Sits at the bottom on phones and as a card above the queue on larger
// screens.
const PlaybackBar = () => {
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const playback = usePlayback();
  const { data: devices } = useDevices();
  const { data: selectedDevice } = useSelectedDevice();

  const deviceName =
    devices.find((device) => device.id === selectedDevice)?.name ??
    'Choose a device';

  return (
    <div className='order-last flex shrink-0 flex-col gap-2.5 border-t border-border bg-background px-4 pt-3 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] sm:order-first sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-4 sm:rounded-2xl sm:border sm:bg-surface sm:p-4'>
      <div className='flex gap-2'>
        <button
          type='button'
          onClick={() => setIsSheetOpen(true)}
          className={`${pickerClass} flex-1 sm:flex-none`}
        >
          <DeviceIcon className='size-[18px] shrink-0 text-muted' />
          <span className='min-w-0 flex-1 truncate text-left'>
            {deviceName}
          </span>
          <ChevronDownIcon className='size-4 shrink-0 text-muted' />
        </button>
        <button
          type='button'
          onClick={() => setIsSheetOpen(true)}
          className={`${pickerClass} shrink-0`}
        >
          {playback.mode === 'playlist' ? 'Playlist' : 'Direct'}
          <ChevronDownIcon className='size-4 text-muted' />
        </button>
      </div>
      <div className='flex gap-2'>
        <LibraryDrawer />
        <Button
          variant='primary'
          size='lg'
          shape='pill'
          onClick={playback.play}
          disabled={!playback.canPlay}
          className='flex-1 sm:flex-none sm:px-6'
        >
          <PlayIcon className='size-4' />
          Play
        </Button>
        <Button
          variant='outline'
          size='lg'
          shape='pill'
          onClick={playback.append}
          disabled={!playback.canAppend}
          className='border-[#3a3a3a] bg-surface text-[15px] font-semibold sm:bg-background'
        >
          <AppendIcon className='size-4' />
          {playback.mode === 'playlist' ? 'Append' : 'Play next'}
        </Button>
      </div>
      <PlaybackSheet open={isSheetOpen} onOpenChange={setIsSheetOpen} />
    </div>
  );
};

export default PlaybackBar;
