import { QueryClient, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  createAlbumEntries,
  getQueueTotals,
  groupIntoBlocks,
  QueueEntry,
} from '@/lib/queue/model';

const queueQueryKey = ['queue'];

// The queue lives only in the query cache and never fetches.
const useQueue = () => {
  const { data: entries } = useQuery<QueueEntry[]>({
    queryKey: queueQueryKey,
    initialData: [],
    enabled: false,
  });

  const blocks = groupIntoBlocks(entries);

  return { entries, blocks, totals: getQueueTotals(blocks) };
};

const updateQueue = (
  queryClient: QueryClient,
  update: (entries: QueueEntry[]) => QueueEntry[],
) => {
  queryClient.setQueryData<QueueEntry[]>(queueQueryKey, (entries = []) =>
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
