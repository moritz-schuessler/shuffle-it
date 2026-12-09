import { queryOptions, useQuery, useQueryClient } from '@tanstack/react-query';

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

export const useSelectDevice = () => {
  const queryClient = useQueryClient();

  return (deviceId: string) =>
    queryClient.setQueryData(selectedDeviceQueryOptions.queryKey, deviceId);
};

export default useSelectedDevice;
