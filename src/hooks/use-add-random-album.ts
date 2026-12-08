import {
  QueryClient,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import { toast } from 'sonner';

import { getAlbums } from '@/lib/spotify-api';
import { getSpotifyAccessToken } from '@/lib/auth/auth-client';
import { useQueue, useQueueActions } from '@/hooks/use-queue';

const totalSavedAlbumsQueryKey = ['total-saved-albums'];
const maxAttempts = 5;

const useAddRandomAlbum = () => {
  const queryClient = useQueryClient();
  const { entries } = useQueue();
  const { addAlbum } = useQueueActions();

  return useMutation({
    mutationKey: ['add-random-album'],
    mutationFn: () =>
      fetchRandomAlbum(
        queryClient,
        new Set(entries.map((entry) => entry.album.id)),
      ),
    onSuccess: (album) => {
      if (!album) {
        toast.info('Your library has no saved albums yet.');
        return;
      }

      addAlbum(album);
    },
  });
};

const fetchTotalSavedAlbums = async () => {
  const accessToken = await getSpotifyAccessToken();

  return (await getAlbums(accessToken, 0, 1)).total;
};

// Prefers albums that are not queued yet, but falls back to a duplicate when
// the library is too small to find a new one within a few attempts.
const fetchRandomAlbum = async (
  queryClient: QueryClient,
  queuedAlbumIds: Set<string>,
) => {
  let total = await queryClient.ensureQueryData({
    queryKey: totalSavedAlbumsQueryKey,
    queryFn: fetchTotalSavedAlbums,
  });
  const accessToken = await getSpotifyAccessToken();
  let fallback: Album | null = null;

  for (let attempt = 0; attempt < maxAttempts && total > 0; attempt++) {
    const offset = Math.floor(Math.random() * total);
    const response = await getAlbums(accessToken, offset, 1);

    if (response.total !== total) {
      total = response.total;
      queryClient.setQueryData(totalSavedAlbumsQueryKey, total);
    }

    const album = response.items[0]?.album;

    if (!album) {
      continue;
    }

    if (!queuedAlbumIds.has(album.id)) {
      return album;
    }

    fallback = album;
  }

  return fallback;
};

export default useAddRandomAlbum;
