'use client';

import { useEffect, useRef } from 'react';
import Button from '@/components/ui/button';
import { PlusIcon } from '@radix-ui/react-icons';

import { useAddRandomAlbum } from '@/hooks/use-random-albums';
import { useQueue } from '@/hooks/use-queue';
import usePlayback from '@/hooks/use-playback';
import AlbumQueue from '@/app/(app)/@shuffle/album-queue';
import Devices from '@/app/(app)/@shuffle/devices';
import FillCard from '@/app/(app)/@shuffle/fill-card';
import PlaybackMode from '@/app/(app)/@shuffle/playback-mode';
import LibraryDrawer from '@/components/library/library-drawer';

const Shuffle = () => {
  const { mutate: addRandomAlbum } = useAddRandomAlbum();
  const playbackMutation = usePlayback();
  const { entries } = useQueue();

  const hasCheckedInitialQueue = useRef(false);

  // The queue outlives this page in the query cache, so only an empty queue
  // gets a starting album. The ref keeps Strict Mode from adding two.
  useEffect(() => {
    if (hasCheckedInitialQueue.current) {
      return;
    }

    hasCheckedInitialQueue.current = true;

    if (entries.length === 0) {
      addRandomAlbum();
    }
  }, [entries.length, addRandomAlbum]);

  return (
    <main className='flex min-h-0 w-full flex-1 flex-col gap-half'>
      <div className='flex min-h-0 flex-1 flex-col gap-half overflow-y-auto'>
        <FillCard />
        <AlbumQueue />
        <Button
          variant='dashed'
          onClick={() => addRandomAlbum()}
          aria-label='Add random album'
          className='flex justify-center'
        >
          <PlusIcon />
        </Button>
      </div>
      <PlaybackMode />
      <div className='flex gap-half'>
        <LibraryDrawer />
        <form
          action={playbackMutation.playQueue}
          className='flex min-w-0 flex-1 gap-half'
        >
          <Devices />
          <Button
            type='submit'
            variant='secondary'
            className='flex shrink-0 justify-center px-4'
          >
            Play
          </Button>
        </form>
      </div>
    </main>
  );
};

export default Shuffle;
