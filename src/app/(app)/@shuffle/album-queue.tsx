import { useState } from 'react';
import Image from 'next/image';
import { Toggle } from '@base-ui/react/toggle';
import Button from '@/components/ui/button';
import {
  ArrowDownIcon,
  ArrowUpIcon,
  Cross1Icon,
  ShuffleIcon,
} from '@radix-ui/react-icons';

import usePlaybackMode from '@/hooks/use-playback-mode';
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

interface QueueBlockRowProps {
  block: QueueBlock;
  isReordering: boolean;
  isFirst: boolean;
  isLast: boolean;
}

const QueueBlockRow = ({
  block,
  isReordering,
  isFirst,
  isLast,
}: QueueBlockRowProps) => {
  const { removeBlock, moveBlock } = useQueueActions();

  return (
    <div className='flex items-center justify-between rounded-md bg-background-200 p-half'>
      <div className='flex items-center gap-2 overflow-hidden'>
        <div className='size-17 shrink-0'>
          {block.album.imageUrl && (
            <Image
              src={block.album.imageUrl}
              alt={`Album Cover of ${block.album.name}`}
              width={300}
              height={300}
              unoptimized
              className='size-full rounded object-cover'
            />
          )}
        </div>
        <div className='flex flex-col overflow-hidden'>
          <span className='truncate'>{block.album.name}</span>
          <span className='truncate text-foreground-200'>
            {block.album.artists.join(', ')}
          </span>
          <span className='flex items-center gap-1 truncate text-sm text-foreground-200'>
            {block.source === 'random' && (
              <span className='rounded border border-border px-1 text-xs'>
                Random
              </span>
            )}
            {formatTrackCount(block)} · {formatDuration(block.durationMs)}
          </span>
        </div>
      </div>
      {isReordering ? (
        <div className='flex shrink-0 flex-col'>
          <Button
            variant='ghost'
            onClick={() => moveBlock(block.key, -1)}
            disabled={isFirst}
            aria-label={`Move ${block.album.name} up`}
          >
            <ArrowUpIcon />
          </Button>
          <Button
            variant='ghost'
            onClick={() => moveBlock(block.key, 1)}
            disabled={isLast}
            aria-label={`Move ${block.album.name} down`}
          >
            <ArrowDownIcon />
          </Button>
        </div>
      ) : (
        <div className='shrink-0'>
          <Button
            variant='ghost'
            onClick={() => removeBlock(block.key)}
            aria-label={`Remove ${block.album.name} from queue`}
          >
            <Cross1Icon />
          </Button>
        </div>
      )}
    </div>
  );
};

const AlbumQueue = () => {
  const { blocks, totals } = useQueue();
  const { shuffle } = useQueueActions();
  const { mode } = usePlaybackMode();
  const [isReordering, setIsReordering] = useState(false);

  // Playlist mode separates what is already in the playlist from what still
  // waits for Append or Play; reordering stays within each part.
  const sections =
    mode === 'playlist'
      ? [
          {
            title: 'In playlist',
            blocks: blocks.filter((block) => block.synced),
          },
          { title: 'New', blocks: blocks.filter((block) => !block.synced) },
        ]
      : [{ title: 'Queue', blocks }];

  return (
    <>
      <div className='flex items-center justify-between gap-half px-half'>
        <span className='text-foreground-200'>
          {formatCount(totals.albumCount, 'album')} ·{' '}
          {formatCount(totals.trackCount, 'track')} ·{' '}
          {formatDuration(totals.durationMs)}
        </span>
        <div className='flex shrink-0 gap-half'>
          {isReordering && (
            <Button
              variant='ghost'
              onClick={shuffle}
              disabled={blocks.length < 2}
              className='flex items-center gap-1 text-sm'
            >
              <ShuffleIcon aria-hidden />
              Shuffle order
            </Button>
          )}
          <Toggle
            pressed={isReordering}
            onPressedChange={setIsReordering}
            className='rounded-md px-2 py-1 text-sm hover:bg-hover-100 data-pressed:bg-button-secondary data-pressed:text-black'
          >
            {isReordering ? 'Done' : 'Reorder'}
          </Toggle>
        </div>
      </div>
      {sections.map(
        (section) =>
          section.blocks.length > 0 && (
            <section key={section.title} className='flex flex-col gap-half'>
              {mode === 'playlist' && (
                <h3 className='px-half text-sm text-foreground-200'>
                  {section.title}
                </h3>
              )}
              {section.blocks.map((block, index) => (
                <QueueBlockRow
                  key={block.key}
                  block={block}
                  isReordering={isReordering}
                  isFirst={index === 0}
                  isLast={index === section.blocks.length - 1}
                />
              ))}
            </section>
          ),
      )}
    </>
  );
};

export default AlbumQueue;
