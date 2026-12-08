'use client';

import { useEffect, useRef } from 'react';
import Button from '@/components/ui/button';
import { PlusIcon } from '@radix-ui/react-icons';

import useAddRandomAlbum from '@/hooks/use-add-random-album';
import { useQueue } from '@/hooks/use-queue';
import usePlayback from '@/hooks/use-playback';
import AlbumQueue from '@/app/(app)/@shuffle/album-queue';
import Devices from '@/app/(app)/@shuffle/devices';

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
    <main className='flex h-full w-full flex-col justify-between gap-half overflow-scroll'>
      <div className='flex h-full w-full flex-col gap-half overflow-scroll'>
        <AlbumQueue />
        <Button
          variant='dashed'
          onClick={() => addRandomAlbum()}
          className='flex justify-center'
        >
          <PlusIcon />
        </Button>
      </div>
      <form
        action={playbackMutation.playQueue}
        className='flex justify-between gap-half'
      >
        <Button type='submit' className='flex w-full justify-center'>
          Play Queue
        </Button>
        <Devices />
      </form>
    </main>
  );
};

export default Shuffle;
