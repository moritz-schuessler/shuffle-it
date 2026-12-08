'use client';

import Button from '@/components/ui/button';
import { PlusIcon } from '@radix-ui/react-icons';

import useAddRandomAlbum from '@/hooks/use-add-random-album';
import usePlayback from '@/hooks/use-playback';
import AlbumQueue from '@/app/(app)/@shuffle/album-queue';
import Devices from '@/app/(app)/@shuffle/devices';

const Shuffle = () => {
  const randomAlbumMutation = useAddRandomAlbum();
  const playbackMutation = usePlayback();

  if (
    randomAlbumMutation.data === undefined &&
    !randomAlbumMutation.isPending
  ) {
    randomAlbumMutation.mutate();
  }

  return (
    <main className='flex h-full w-full flex-col justify-between gap-half overflow-scroll'>
      <div className='flex h-full w-full flex-col gap-half overflow-scroll'>
        <AlbumQueue />
        <Button
          variant='dashed'
          onClick={() => randomAlbumMutation.mutate()}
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
