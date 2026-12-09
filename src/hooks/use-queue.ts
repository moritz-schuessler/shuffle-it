import {
  QueryClient,
  queryOptions,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import {
  addTrackToBlock,
  createAlbumEntries,
  getQueueTotals,
  groupIntoBlocks,
  mergePlaylistIntoQueue,
  moveBlock,
  moveBlockTo,
  QueueEntry,
  QueueOrigin,
  shuffleBlocks,
} from '@/lib/queue/model';
import { albumTracksQueryOptions } from '@/hooks/use-album-tracks';
import type { Album, PlaylistTrack } from '@/lib/spotify-api/schemas';

// Client-only state: written through setQueryData, never fetched. A refetch
// (e.g. a global invalidate) only returns what is already cached.
const queueQueryOptions = queryOptions({
  queryKey: ['queue'],
  queryFn: ({ client, queryKey }): QueueEntry[] =>
    client.getQueryData(queryKey) ?? [],
  initialData: (): QueueEntry[] => [],
  staleTime: Infinity,
  gcTime: Infinity,
});

const useQueue = () => {
  const { data: entries } = useQuery(queueQueryOptions);

  const blocks = groupIntoBlocks(entries);

  return { entries, blocks, totals: getQueueTotals(blocks) };
};

const getQueueEntries = (queryClient: QueryClient) =>
  queryClient.getQueryData(queueQueryOptions.queryKey) ?? [];

const updateQueue = (
  queryClient: QueryClient,
  update: (entries: QueueEntry[]) => QueueEntry[],
) => {
  queryClient.setQueryData(queueQueryOptions.queryKey, (entries = []) =>
    update(entries),
  );
};

const appendAlbum = (
  queryClient: QueryClient,
  album: Album,
  origin: QueueOrigin,
) => {
  // Saved albums already carry their track list, so the album details can
  // open without a request. Longer albums are fetched in full later.
  if (!album.tracks.next) {
    queryClient.setQueryData(
      albumTracksQueryOptions(album.id).queryKey,
      album.tracks.items,
    );
  }

  updateQueue(queryClient, (entries) => [
    ...entries,
    ...createAlbumEntries(album, origin),
  ]);
};

const removeUnlockedAlbums = (queryClient: QueryClient) =>
  updateQueue(queryClient, (entries) =>
    entries.filter((entry) => entry.isLocked),
  );

const setSynced = (
  queryClient: QueryClient,
  keys: Set<string>,
  synced: boolean,
) =>
  updateQueue(queryClient, (entries) =>
    entries.map((entry) =>
      keys.has(entry.key) ? { ...entry, synced } : entry,
    ),
  );

const mergePlaylist = (queryClient: QueryClient, tracks: PlaylistTrack[]) =>
  updateQueue(queryClient, (entries) =>
    mergePlaylistIntoQueue(entries, tracks),
  );

const removeSynced = (queryClient: QueryClient) =>
  updateQueue(queryClient, (entries) =>
    entries.filter((entry) => !entry.synced),
  );

const useQueueActions = () => {
  const queryClient = useQueryClient();

  return {
    addAlbum: (album: Album) => appendAlbum(queryClient, album, 'library'),
    addTrack: (
      groupKey: string,
      track: { uri: string; durationMs: number },
      albumOrder: string[],
    ) =>
      updateQueue(queryClient, (entries) =>
        addTrackToBlock(entries, groupKey, track, albumOrder),
      ),
    removeTrack: (entryKey: string) =>
      updateQueue(queryClient, (entries) =>
        entries.filter((entry) => entry.key !== entryKey),
      ),
    removeBlock: (groupKey: string) =>
      updateQueue(queryClient, (entries) =>
        entries.filter((entry) => entry.groupKey !== groupKey),
      ),
    setBlockLocked: (groupKey: string, isLocked: boolean) =>
      updateQueue(queryClient, (entries) =>
        entries.map((entry) =>
          entry.groupKey === groupKey ? { ...entry, isLocked } : entry,
        ),
      ),
    moveBlock: (groupKey: string, offset: -1 | 1) =>
      updateQueue(queryClient, (entries) =>
        moveBlock(entries, groupKey, offset),
      ),
    moveBlockTo: (groupKey: string, targetKey: string) =>
      updateQueue(queryClient, (entries) =>
        moveBlockTo(entries, groupKey, targetKey),
      ),
    shuffle: () => updateQueue(queryClient, shuffleBlocks),
    clear: () => updateQueue(queryClient, () => []),
  };
};

export {
  appendAlbum,
  getQueueEntries,
  mergePlaylist,
  removeUnlockedAlbums,
  removeSynced,
  setSynced,
  useQueue,
  useQueueActions,
};
