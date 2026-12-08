import {
  QueryClient,
  queryOptions,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import {
  createAlbumEntries,
  getQueueTotals,
  groupIntoBlocks,
  mergePlaylistIntoQueue,
  moveBlock,
  moveBlockTo,
  QueueEntry,
  QueueSource,
  shuffleBlocks,
} from '@/lib/queue/model';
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
  source: QueueSource,
) =>
  updateQueue(queryClient, (entries) => [
    ...entries,
    ...createAlbumEntries(album, source),
  ]);

const removeRandomAlbums = (queryClient: QueryClient) =>
  updateQueue(queryClient, (entries) =>
    entries.filter((entry) => entry.source !== 'random'),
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
    addAlbum: (album: Album) => appendAlbum(queryClient, album, 'manual'),
    removeBlock: (groupKey: string) =>
      updateQueue(queryClient, (entries) =>
        entries.filter((entry) => entry.groupKey !== groupKey),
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
  removeRandomAlbums,
  removeSynced,
  setSynced,
  useQueue,
  useQueueActions,
};
