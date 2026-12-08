import { useMutation } from '@tanstack/react-query';

import { putPlayback } from '@/lib/spotify-api';
import { getSpotifyAccessToken } from '@/lib/auth/auth-client';
import { toast } from 'sonner';
import { useQueue, useQueueActions } from '@/hooks/use-queue';

const usePlayback = () => {
  const { entries } = useQueue();
  const { clear } = useQueueActions();

  const mutation = useMutation({
    mutationFn: ({ device, uris }: { device: string; uris: string[] }) =>
      mutationFunction(device, uris),
    onSuccess: () => {
      toast.success('Played Queue');
      clear();
    },
  });

  const playQueue = (formData: FormData) => {
    const uris = entries.map((entry) => entry.uri);

    const device = formData.get('selected-device')!.toString();

    mutation.mutate({ device, uris });
  };

  return { isPending: mutation.isPending, playQueue };
};

const mutationFunction = async (device: string, uris: string[]) => {
  const accessToken = await getSpotifyAccessToken();

  await putPlayback(accessToken, uris, device);
};

export default usePlayback;
