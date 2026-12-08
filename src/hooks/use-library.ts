import { useInfiniteQuery } from '@tanstack/react-query';
import { getAlbums } from '@/lib/spotify-api';
import { getSpotifyAccessToken } from '@/lib/auth/auth-client';

const useLibrary = () => {
  return useInfiniteQuery({
    queryKey: ['albums'],
    queryFn: ({ pageParam }) =>
      queryFunction(pageParam.offset, pageParam.limit),
    initialPageParam: { offset: 0, limit: 20 },
    getNextPageParam: (lastPage) => {
      if (lastPage.next) {
        return {
          offset: lastPage.offset + lastPage.limit,
          limit: lastPage.limit,
        };
      }
    },
  });
};

const queryFunction = async (offset: number, limit: number) => {
  const accessToken = await getSpotifyAccessToken();

  return await getAlbums(accessToken, offset, limit);
};

export default useLibrary;
