import { useInfiniteQuery } from '@tanstack/react-query';
import { getAlbums } from '@/lib/spotify-api';

const useLibrary = () => {
  return useInfiniteQuery({
    queryKey: ['albums'],
    queryFn: ({ pageParam }) => getAlbums(pageParam.offset, pageParam.limit),
    initialPageParam: { offset: 0, limit: 50 },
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

export default useLibrary;
