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

  return (
    <Button
      variant='ghost'
      onClick={() => addAlbum(album)}
      aria-label={`Add ${album.name} to queue`}
      className='flex w-full items-center gap-2 p-half text-left'
    >
      <div className='size-12 shrink-0'>
        {cover && (
          <Image
            src={cover.url}
            alt=''
            width={96}
            height={96}
            unoptimized
            className='size-full rounded object-cover'
          />
        )}
      </div>
      <div className='flex min-w-0 flex-1 flex-col'>
        <span className='truncate'>{album.name}</span>
        <span className='truncate text-sm text-foreground-200'>
          {album.artists.map((artist) => artist.name).join(', ')}
        </span>
        <span className='flex items-center gap-1 text-xs text-foreground-200'>
          <span className='rounded border border-border px-1'>
            {albumTypeLabels[album.album_type] ?? album.album_type}
          </span>
          {formatCount(album.total_tracks, 'track')}
        </span>
      </div>
      <div className='shrink-0 p-half'>
        {isQueued ? (
          <CheckIcon aria-label='In queue' />
        ) : (
          <PlusIcon aria-hidden />
        )}
      </div>
    </Button>
  );
};

export default LibraryAlbum;
