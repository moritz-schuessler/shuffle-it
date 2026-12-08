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
  QueueEntry,
} from '@/lib/queue/model';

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

const updateQueue = (
  queryClient: QueryClient,
  update: (entries: QueueEntry[]) => QueueEntry[],
) => {
  queryClient.setQueryData(queueQueryOptions.queryKey, (entries = []) =>
    update(entries),
  );
};

const useQueueActions = () => {
  const queryClient = useQueryClient();

  return {
    addAlbum: (album: Album) =>
      updateQueue(queryClient, (entries) => [
        ...entries,
        ...createAlbumEntries(album),
      ]),
    removeBlock: (groupKey: string) =>
      updateQueue(queryClient, (entries) =>
        entries.filter((entry) => entry.groupKey !== groupKey),
      ),
    clear: () => updateQueue(queryClient, () => []),
  };
};

export { useQueue, useQueueActions };
