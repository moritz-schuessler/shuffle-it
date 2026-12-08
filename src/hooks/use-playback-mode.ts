import { queryOptions, useQuery, useQueryClient } from '@tanstack/react-query';

import { readStorage, writeStorage } from '@/lib/storage';

export type PlaybackMode = 'direct' | 'playlist';

const playbackModeKey = 'shuffle-it-playback-mode';

// Read on the client only, so the server render always starts with direct.
const playbackModeQueryOptions = queryOptions({
  queryKey: ['playback-mode'],
  queryFn: (): PlaybackMode =>
    readStorage(playbackModeKey) === 'playlist' ? 'playlist' : 'direct',
  staleTime: Infinity,
  gcTime: Infinity,
});

const usePlaybackMode = () => {
  const queryClient = useQueryClient();
  const { data: mode = 'direct', isSuccess } = useQuery(
    playbackModeQueryOptions,
  );

  const setMode = (next: PlaybackMode) => {
    writeStorage(playbackModeKey, next);
    queryClient.setQueryData(playbackModeQueryOptions.queryKey, next);
  };

  return { mode, isLoaded: isSuccess, setMode };
};

export default usePlaybackMode;
