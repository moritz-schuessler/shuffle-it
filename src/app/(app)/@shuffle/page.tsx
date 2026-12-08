'use client';

import { useEffect, useRef } from 'react';
import Button from '@/components/ui/button';
import { PlusIcon, TrackNextIcon } from '@radix-ui/react-icons';

import { useAddRandomAlbum } from '@/hooks/use-random-albums';
import { useQueue } from '@/hooks/use-queue';
import usePlaybackMode from '@/hooks/use-playback-mode';
import usePlaylistSync from '@/hooks/use-playlist-sync';
import usePlayback from '@/hooks/use-playback';
import AlbumQueue from '@/app/(app)/@shuffle/album-queue';
import Devices from '@/app/(app)/@shuffle/devices';
import FillCard from '@/app/(app)/@shuffle/fill-card';
import PlaybackMode from '@/app/(app)/@shuffle/playback-mode';
import LibraryDrawer from '@/components/library/library-drawer';

const Shuffle = () => {
  const { mutate: addRandomAlbum } = useAddRandomAlbum();
  const playback = usePlayback();
  const { entries } = useQueue();
  const { mode, isLoaded: isModeLoaded } = usePlaybackMode();

  usePlaylistSync();

  const hasCheckedInitialQueue = useRef(false);

  // The queue outlives this page in the query cache, so only an empty queue
  // gets a starting album. In playlist mode the playlist fills the queue
  // instead. The ref keeps Strict Mode from adding two.
  useEffect(() => {
    if (!isModeLoaded || hasCheckedInitialQueue.current) {
      return;
    }

    hasCheckedInitialQueue.current = true;

    if (mode === 'direct' && entries.length === 0) {
      addRandomAlbum();
    }
  }, [isModeLoaded, mode, entries.length, addRandomAlbum]);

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
        <Devices />
        <Button
          onClick={playback.append}
          disabled={!playback.canAppend}
          className='flex shrink-0 items-center justify-center gap-1 px-3'
        >
          <TrackNextIcon aria-hidden className='size-4' />
          {playback.mode === 'playlist' ? 'Append' : 'Play next'}
        </Button>
        <Button
          variant='secondary'
          onClick={playback.play}
          disabled={!playback.canPlay}
          className='flex shrink-0 justify-center px-4'
        >
          Play
        </Button>
      </div>
    </main>
  );
};

export default Shuffle;
