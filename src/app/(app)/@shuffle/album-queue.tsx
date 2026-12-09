import { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import Image from 'next/image';
import { Collapsible } from '@base-ui/react/collapsible';
import {
  closestCenter,
  DndContext,
  DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import {
  ChevronDownIcon,
  ChevronUpIcon,
  Cross1Icon,
  DragHandleDots2Icon,
  LockClosedIcon,
  LockOpen1Icon,
  PlusIcon,
} from '@radix-ui/react-icons';

import AlbumDetails from '@/app/(app)/@shuffle/album-details';
import OpenPlaylistLink from '@/components/open-playlist-link';
import Button from '@/components/ui/button';
import { albumTracksQueryOptions } from '@/hooks/use-album-tracks';
import usePlaybackMode from '@/hooks/use-playback-mode';
import { useQueue, useQueueActions } from '@/hooks/use-queue';
import { useAddRandomAlbum } from '@/hooks/use-random-albums';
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
  const { removeBlock, moveBlock, setBlockLocked } = useQueueActions();
  const isKept = block.isLocked;
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: block.key });

  return (
    <li
      ref={setNodeRef}
      style={{
        transform: transform
          ? `translate3d(${transform.x}px, ${transform.y}px, 0)`
          : undefined,
        transition,
      }}
      className={`relative rounded-[14px] bg-surface ${
        isDragging ? 'z-10 shadow-2xl ring-1 ring-border-strong' : ''
      }`}
    >
      <Collapsible.Root disabled={isReordering}>
        <div className='flex items-center gap-2.5 py-2 pr-1 pl-1'>
          <button
            ref={setActivatorNodeRef}
            {...attributes}
            {...listeners}
            aria-label={`Drag ${block.album.name} to reorder`}
            className='flex h-11 w-6 shrink-0 cursor-grab touch-none items-center justify-center rounded-lg text-faint outline-none focus-visible:ring-2 focus-visible:ring-faint active:cursor-grabbing'
          >
            <DragHandleDots2Icon className='size-4' />
          </button>
          <Collapsible.Trigger
            aria-label={`Show tracks of ${block.album.name}`}
            className='group flex min-w-0 flex-1 items-center gap-2.5 rounded-lg text-left outline-none focus-visible:ring-2 focus-visible:ring-faint'
          >
            <span className='size-13 shrink-0 overflow-hidden rounded-md bg-elevated'>
              {block.album.imageUrl && (
                <Image
                  src={block.album.imageUrl}
                  alt=''
                  width={104}
                  height={104}
                  unoptimized
                  className='size-full object-cover'
                />
              )}
            </span>
            <span className='flex min-w-0 flex-1 flex-col gap-0.5'>
              <span className='flex min-w-0 items-center gap-1.5'>
                <span className='truncate text-[15px] font-medium'>
                  {block.album.name}
                </span>
                {block.origin === 'random' && (
                  <span className='shrink-0 rounded-full bg-chip px-1.5 py-0.5 text-[11px] font-medium text-subtle'>
                    Random
                  </span>
                )}
              </span>
              <span className='truncate text-[13px] text-muted'>
                {block.album.artists.join(', ')}
              </span>
              <span className='flex min-w-0 items-center gap-1 text-xs text-muted'>
                <span className='truncate'>
                  {formatTrackCount(block)} · {formatDuration(block.durationMs)}
                </span>
                <ChevronDownIcon
                  aria-hidden
                  className='size-3.5 shrink-0 transition-transform duration-150 ease-out group-data-panel-open:rotate-180 motion-reduce:transition-none'
                />
              </span>
            </span>
          </Collapsible.Trigger>
          {isReordering ? (
            <div className='flex shrink-0'>
              <Button
                variant='ghost'
                size='icon'
                onClick={() => moveBlock(block.key, -1)}
                disabled={isFirst}
                aria-label={`Move ${block.album.name} up`}
              >
                <ChevronUpIcon className='size-4.5' />
              </Button>
              <Button
                variant='ghost'
                size='icon'
                onClick={() => moveBlock(block.key, 1)}
                disabled={isLast}
                aria-label={`Move ${block.album.name} down`}
              >
                <ChevronDownIcon className='size-4.5' />
              </Button>
            </div>
          ) : (
            <div className='flex shrink-0'>
              <Button
                variant='ghost'
                size='icon'
                aria-pressed={isKept}
                onClick={() => setBlockLocked(block.key, !isKept)}
                aria-label={`Keep ${block.album.name} when re-rolling`}
                title={
                  isKept
                    ? 'Kept on re-roll. Tap to make it replaceable.'
                    : 'Replaced on re-roll. Tap to keep it.'
                }
                className={isKept ? 'text-subtle' : undefined}
              >
                {isKept ? <LockClosedIcon /> : <LockOpen1Icon />}
              </Button>
              <Button
                variant='ghost'
                size='icon'
                onClick={() => removeBlock(block.key)}
                aria-label={`Remove ${block.album.name} from queue`}
              >
                <Cross1Icon />
              </Button>
            </div>
          )}
        </div>
        <Collapsible.Panel className='h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-150 ease-out data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none'>
          <div className='border-t border-border px-1 pt-1 pb-2'>
            <AlbumDetails block={block} />
          </div>
        </Collapsible.Panel>
      </Collapsible.Root>
    </li>
  );
};

const SortIcon = () => (
  <svg
    viewBox='0 0 24 24'
    fill='none'
    stroke='currentColor'
    strokeWidth='2'
    strokeLinecap='round'
    strokeLinejoin='round'
    aria-hidden='true'
    className='size-[15px]'
  >
    <path d='M7 4v16' />
    <path d='M3 8l4-4 4 4' />
    <path d='M17 20V4' />
    <path d='M13 16l4 4 4-4' />
  </svg>
);

const AlbumQueue = () => {
  const { blocks, totals } = useQueue();
  const queryClient = useQueryClient();

  // Albums from the playlist (and long ones) come without their track list;
  // loading it ahead keeps the details from popping in. Failures stay quiet
  // here and show up when the details open.
  const albumIds = Array.from(
    new Set(blocks.map((block) => block.album.id)),
  ).join(',');

  useEffect(() => {
    for (const albumId of albumIds ? albumIds.split(',') : []) {
      queryClient.prefetchQuery(albumTracksQueryOptions(albumId));
    }
  }, [albumIds, queryClient]);

  const { shuffle, moveBlockTo } = useQueueActions();
  const { mode } = usePlaybackMode();
  const { mutate: addRandomAlbum, isPending: isAddingRandom } =
    useAddRandomAlbum();
  const [isReordering, setIsReordering] = useState(false);

  // A small distance keeps taps on the handle from starting a drag.
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (over && active.id !== over.id) {
      moveBlockTo(String(active.id), String(over.id));
    }
  };

  // Playlist mode separates what is already in the playlist from what still
  // waits for Append or Play; reordering stays within each part.
  const sections =
    mode === 'playlist'
      ? [
          {
            title: 'In playlist',
            isPlaylist: true,
            blocks: blocks.filter((block) => block.synced),
          },
          {
            title: 'New',
            isPlaylist: false,
            blocks: blocks.filter((block) => !block.synced),
          },
        ]
      : [{ title: 'Queue', isPlaylist: false, blocks }];

  return (
    <section aria-label='Queue' className='flex flex-col gap-2'>
      <div className='flex min-h-10 items-center justify-between gap-2'>
        <div className='flex min-w-0 flex-col'>
          <h2 className='text-[15px] font-semibold'>Queue</h2>
          <span className='truncate text-[13px] text-muted'>
            {formatCount(totals.albumCount, 'album')} ·{' '}
            {formatCount(totals.trackCount, 'track')} ·{' '}
            {formatDuration(totals.durationMs)}
          </span>
        </div>
        <div className='flex gap-1.5'>
          {isReordering && (
            <Button
              variant='outline'
              size='sm'
              shape='pill'
              onClick={shuffle}
              disabled={blocks.length < 2}
            >
              Shuffle order
            </Button>
          )}
          <Button
            variant={isReordering ? 'primary' : 'outline'}
            size='sm'
            shape='pill'
            aria-pressed={isReordering}
            onClick={() => setIsReordering((current) => !current)}
            disabled={blocks.length < 2 && !isReordering}
          >
            <SortIcon />
            {isReordering ? 'Done' : 'Reorder'}
          </Button>
        </div>
      </div>
      {mode === 'direct' && blocks.length === 0 && (
        <p className='rounded-[14px] border border-dashed border-border-strong p-5 text-center text-sm leading-normal text-muted'>
          Your queue is empty. Add albums from your library or fill it up with
          random ones.
        </p>
      )}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        {sections.map(
          (section) =>
            (section.blocks.length > 0 || section.isPlaylist) && (
              <div key={section.title} className='flex flex-col gap-2'>
                {mode === 'playlist' && (
                  <div className='flex min-h-9 items-center justify-between gap-2 px-1 pt-1'>
                    <h3 className='text-xs font-medium text-muted'>
                      {section.title}
                    </h3>
                    {section.isPlaylist && <OpenPlaylistLink />}
                  </div>
                )}
                {section.isPlaylist && section.blocks.length === 0 && (
                  <p className='px-1 text-sm text-muted'>
                    The playlist is empty. Use Append or Play to fill it.
                  </p>
                )}
                <SortableContext
                  items={section.blocks.map((block) => block.key)}
                  strategy={verticalListSortingStrategy}
                >
                  <ol className='flex flex-col gap-2'>
                    {section.blocks.map((block, index) => (
                      <QueueBlockRow
                        key={block.key}
                        block={block}
                        isReordering={isReordering}
                        isFirst={index === 0}
                        isLast={index === section.blocks.length - 1}
                      />
                    ))}
                  </ol>
                </SortableContext>
              </div>
            ),
        )}
      </DndContext>
      <Button
        variant='dashed'
        onClick={() => addRandomAlbum()}
        disabled={isAddingRandom}
        className='h-13'
      >
        <PlusIcon />
        Add random album
      </Button>
    </section>
  );
};

export default AlbumQueue;
