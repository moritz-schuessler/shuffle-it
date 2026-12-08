import {
  QueryClient,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';

import { getAlbums } from '@/lib/spotify-api';
import { getSpotifyAccessToken } from '@/lib/auth/auth-client';

const useQueue = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['queue'],
    mutationFn: () => queryFunction(queryClient),
    onSuccess: (data) => {
      queryClient.setQueryData(['queue'], (oldData: Album[]) => {
        if (!oldData) {
          return [data];
        }

        return [...oldData, data];
      });
    },
  });
};

const queryFunction = async (queryClient: QueryClient) => {
  const accessToken = await getSpotifyAccessToken();

  const totalSavedAlbums = await queryClient.ensureQueryData({
    queryKey: ['total-saved-albums', accessToken],
    queryFn: async () => (await getAlbums(accessToken, 1, 1)).total,
  });

  const offset = Math.floor(Math.random() * totalSavedAlbums);

  const response = await getAlbums(accessToken, offset, 1);

  if (totalSavedAlbums !== response.total) {
    queryClient.setQueryData(['total-saved-albums'], () => response.total);
  }

  return response.items[0].album;
};
export default useQueue;
