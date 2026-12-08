import { queryOptions, useQuery } from '@tanstack/react-query';

// Client-only state, see use-queue.ts.
const selectedDeviceQueryOptions = queryOptions({
  queryKey: ['selected-device'],
  queryFn: ({ client, queryKey }): string | null =>
    client.getQueryData(queryKey) ?? null,
  initialData: (): string | null => null,
  staleTime: Infinity,
  gcTime: Infinity,
});

const useSelectedDevice = () => {
  return useQuery(selectedDeviceQueryOptions);
};

export default useSelectedDevice;
