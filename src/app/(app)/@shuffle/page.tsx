'use client';

import { useEffect, useRef } from 'react';

import { useAddRandomAlbum } from '@/hooks/use-random-albums';
import { useQueue } from '@/hooks/use-queue';
import usePlaybackMode from '@/hooks/use-playback-mode';
import usePlaylistSync from '@/hooks/use-playlist-sync';
import AlbumQueue from '@/app/(app)/@shuffle/album-queue';
import FillCard from '@/app/(app)/@shuffle/fill-card';
import PlaybackBar from '@/app/(app)/@shuffle/playback-bar';
import QueueSummary from '@/app/(app)/@shuffle/queue-summary';

const Shuffle = () => {
  const { mutate: addRandomAlbum } = useAddRandomAlbum();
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
    <main className='flex min-h-0 min-w-0 flex-1 flex-col lg:gap-4'>
      <div className='flex min-h-0 flex-1 flex-col gap-3.5 overflow-y-auto px-4 pt-1 pb-4 lg:px-0'>
        <QueueSummary />
        <FillCard />
        <AlbumQueue />
      </div>
      <PlaybackBar />
    </main>
  );
};

export default Shuffle;
