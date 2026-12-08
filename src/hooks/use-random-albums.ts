import {
  QueryClient,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import { toast } from 'sonner';

import { getAlbums } from '@/lib/spotify-api';
import { getSpotifyAccessToken } from '@/lib/auth/auth-client';
import {
  appendAlbum,
  getQueueEntries,
  removeRandomAlbums,
} from '@/hooks/use-queue';
import {
  FillTarget,
  getQueueTotals,
  groupIntoBlocks,
  isFillTargetReached,
} from '@/lib/queue/model';

const totalSavedAlbumsQueryKey = ['total-saved-albums'];
const maxAttempts = 5;
// Keeps a fill with many short singles from firing hundreds of requests.
const maxFillAlbums = 100;

class EmptyLibraryError extends Error {
  constructor() {
    super('Your library has no saved albums yet.');
    this.name = 'EmptyLibraryError';
  }
}

const fetchTotalSavedAlbums = async () => {
  const accessToken = await getSpotifyAccessToken();

  return (await getAlbums(accessToken, 0, 1)).total;
};

// Prefers albums that are not queued yet, but falls back to a duplicate when
// the library is too small to find a new one within a few attempts.
const fetchRandomAlbum = async (queryClient: QueryClient) => {
  const queuedAlbumIds = new Set(
    getQueueEntries(queryClient).map((entry) => entry.album.id),
  );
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

  if (!fallback) {
    throw new EmptyLibraryError();
  }

  return fallback;
};

const addRandomAlbum = async (queryClient: QueryClient) => {
  appendAlbum(queryClient, await fetchRandomAlbum(queryClient), 'random');
};

// Albums are appended one by one so the queue grows visibly while filling.
const fillQueue = async (queryClient: QueryClient, target: FillTarget) => {
  for (let added = 0; added < maxFillAlbums; added++) {
    const totals = getQueueTotals(
      groupIntoBlocks(getQueueEntries(queryClient)),
    );

    if (isFillTargetReached(totals, target)) {
      return;
    }

    await addRandomAlbum(queryClient);
  }

  toast.info(`Stopped filling after ${maxFillAlbums} albums.`);
};

const showEmptyLibrary = (error: Error) => {
  if (error instanceof EmptyLibraryError) {
    toast.info(error.message);
  }
};

const useAddRandomAlbum = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['add-random-album'],
    mutationFn: () => addRandomAlbum(queryClient),
    onError: showEmptyLibrary,
  });
};

const useFillQueue = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['fill-queue'],
    mutationFn: async ({
      target,
      reroll,
    }: {
      target: FillTarget;
      reroll: boolean;
    }) => {
      if (reroll) {
        removeRandomAlbums(queryClient);
      }

      await fillQueue(queryClient, target);
    },
    onError: showEmptyLibrary,
  });
};

export { useAddRandomAlbum, useFillQueue };
