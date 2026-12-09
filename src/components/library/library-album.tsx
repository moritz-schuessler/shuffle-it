import Image from 'next/image';
import { CheckIcon, PlusIcon } from '@radix-ui/react-icons';

import Button from '@/components/ui/button';
import { useQueueActions } from '@/hooks/use-queue';
import { formatCount } from '@/lib/format';
import type { Album } from '@/lib/spotify-api/schemas';

const albumTypeLabels: Record<string, string> = {
  album: 'Album',
  single: 'Single',
  compilation: 'Compilation',
};

interface Props {
  album: Album;
  isQueued: boolean;
}

const LibraryAlbum = ({ album, isQueued }: Props) => {
  const { addAlbum } = useQueueActions();
  const cover = album.images[1] ?? album.images[0];
  const details = [
    album.artists.map((artist) => artist.name).join(', '),
    albumTypeLabels[album.album_type] ?? album.album_type,
    formatCount(album.total_tracks, 'track'),
  ].join(' · ');

  return (
    <div className='flex items-center gap-3 py-1.5'>
      <div className='size-12 shrink-0 overflow-hidden rounded-md bg-elevated'>
        {cover && (
          <Image
            src={cover.url}
            alt=''
            width={96}
            height={96}
            unoptimized
            className='size-full object-cover'
          />
        )}
      </div>
      <div className='flex min-w-0 flex-1 flex-col gap-0.5'>
        <span className='truncate text-[15px] font-medium'>{album.name}</span>
        <span className='truncate text-[13px] text-muted'>{details}</span>
      </div>
      {/* Queued albums can be added again, e.g. to hear them twice. */}
      <Button
        variant={isQueued ? 'primary' : 'outline'}
        size='icon'
        shape='pill'
        onClick={() => addAlbum(album)}
        aria-label={
          isQueued
            ? `${album.name} is queued, add again`
            : `Add ${album.name} to queue`
        }
      >
        {isQueued ? (
          <CheckIcon className='size-[18px]' />
        ) : (
          <PlusIcon className='size-[18px]' />
        )}
      </Button>
    </div>
  );
};

export default LibraryAlbum;
