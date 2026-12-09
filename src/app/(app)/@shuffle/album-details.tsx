import { CheckIcon, PlusIcon } from '@radix-ui/react-icons';

import Button from '@/components/ui/button';
import useAlbumTracks from '@/hooks/use-album-tracks';
import { useQueue, useQueueActions } from '@/hooks/use-queue';
import { formatTrackDuration } from '@/lib/format';
import { QueueBlock } from '@/lib/queue/model';

interface Props {
  block: QueueBlock;
}

// All tracks of the album: the ones in this block can be removed, missing
// ones added back at their place in the album.
const AlbumDetails = ({ block }: Props) => {
  const { data: tracks, status, error } = useAlbumTracks(block.album.id);
  const { entries } = useQueue();
  const { addTrack, removeTrack } = useQueueActions();

  // Placeholders keep the panel at its final height while loading.
  if (status === 'pending') {
    return (
      <ol aria-busy aria-label='Loading tracks' className='flex flex-col'>
        {Array.from(
          { length: Math.min(block.album.totalTracks, 50) },
          (_, index) => (
            <li key={index} className='flex h-10 items-center gap-3 pl-2'>
              <span className='h-3 w-7 rounded bg-elevated' />
              <span className='h-3 flex-1 rounded bg-elevated' />
            </li>
          ),
        )}
      </ol>
    );
  }

  if (status === 'error') {
    return (
      <p className='px-2 py-3 text-sm text-muted'>
        Could not load the tracks: {error.message}
      </p>
    );
  }

  const keyByUri = new Map(
    block.entries.map((entry) => [entry.uri, entry.key]),
  );
  // Reordering can split an album into several blocks.
  const elsewhere = new Set(
    entries
      .filter(
        (entry) =>
          entry.album.id === block.album.id && entry.groupKey !== block.key,
      )
      .map((entry) => entry.uri),
  );
  const albumOrder = tracks.map((track) => track.uri);
  const hasSeveralDiscs = tracks.some((track) => track.disc_number > 1);

  return (
    <ol aria-label={`Tracks of ${block.album.name}`} className='flex flex-col'>
      {tracks.map((track) => {
        const entryKey = keyByUri.get(track.uri);
        const isElsewhere = !entryKey && elsewhere.has(track.uri);

        return (
          <li
            key={track.uri}
            className='flex h-10 items-center gap-3 rounded-lg pl-2 text-sm'
          >
            <span className='w-7 shrink-0 text-right text-xs text-muted tabular-nums'>
              {hasSeveralDiscs
                ? `${track.disc_number}.${track.track_number}`
                : track.track_number}
            </span>
            <span
              className={`min-w-0 flex-1 truncate ${entryKey ? '' : 'text-muted'}`}
            >
              {track.name}
            </span>
            {isElsewhere && (
              <span className='shrink-0 text-xs text-muted'>
                In another block
              </span>
            )}
            <span className='shrink-0 text-xs text-muted tabular-nums'>
              {formatTrackDuration(track.duration_ms)}
            </span>
            {entryKey ? (
              <Button
                variant='ghost'
                size='icon-sm'
                onClick={() => removeTrack(entryKey)}
                aria-label={`Remove ${track.name} from queue`}
                className='text-foreground'
              >
                <CheckIcon />
              </Button>
            ) : (
              <Button
                variant='ghost'
                size='icon-sm'
                onClick={() =>
                  addTrack(
                    block.key,
                    { uri: track.uri, durationMs: track.duration_ms },
                    albumOrder,
                  )
                }
                disabled={isElsewhere}
                aria-label={`Add ${track.name} to queue`}
              >
                <PlusIcon />
              </Button>
            )}
          </li>
        );
      })}
    </ol>
  );
};

export default AlbumDetails;
