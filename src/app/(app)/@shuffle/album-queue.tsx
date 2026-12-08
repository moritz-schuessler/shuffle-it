import Image from 'next/image';
import Button from '@/components/ui/button';
import { Cross1Icon } from '@radix-ui/react-icons';

import { useQueue, useQueueActions } from '@/hooks/use-queue';
import { formatCount, formatDuration } from '@/lib/format';
import { QueueBlock } from '@/lib/queue/model';

const formatTrackCount = (block: QueueBlock) => {
  const queued = block.entries.length;

  if (queued < block.album.totalTracks) {
    return `${queued} of ${formatCount(block.album.totalTracks, 'track')}`;
  }

  return formatCount(queued, 'track');
};

const AlbumQueue = () => {
  const { blocks, totals } = useQueue();
  const { removeBlock } = useQueueActions();

  return (
    <>
      <div className='px-half text-foreground-200'>
        {formatCount(totals.albumCount, 'album')} ·{' '}
        {formatCount(totals.trackCount, 'track')} ·{' '}
        {formatDuration(totals.durationMs)}
      </div>
      {blocks.map((block) => (
        <div
          key={block.key}
          className='flex items-center justify-between rounded-md bg-background-200 p-half'
        >
          <div className='flex gap-2 overflow-hidden'>
            <div className='flex aspect-square w-12 shrink-0 grow-0'>
              {block.album.imageUrl && (
                <Image
                  src={block.album.imageUrl}
                  alt={`Album Cover of ${block.album.name}`}
                  width={300}
                  height={300}
                  unoptimized
                  className='aspect-square grow rounded'
                />
              )}
            </div>
            <div className='flex flex-col overflow-hidden'>
              <span className='truncate'>{block.album.name}</span>
              <span className='truncate text-foreground-200'>
                {block.album.artists.join(', ')}
              </span>
              <span className='truncate text-sm text-foreground-200'>
                {formatTrackCount(block)} · {formatDuration(block.durationMs)}
              </span>
            </div>
          </div>
          <div className='shrink-0'>
            <Button variant='ghost' onClick={() => removeBlock(block.key)}>
              <Cross1Icon aria-label='Remove Album from Queue' />
            </Button>
          </div>
        </div>
      ))}
    </>
  );
};

export default AlbumQueue;
