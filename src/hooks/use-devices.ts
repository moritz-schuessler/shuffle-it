import { useQuery, useQueryClient } from '@tanstack/react-query';

import { getDevices } from '@/lib/spotify-api';
import { getSpotifyAccessToken } from '@/lib/auth/auth-client';

const useDevices = () => {
  const queryClient = useQueryClient();

  const response = useQuery({
    queryKey: ['devices'],
    queryFn: () => queryFunction(),
    initialData: [],
  });

  const activeDevice = queryClient.getQueryData(['selected-device']);

  if (response.isSuccess && !activeDevice) {
    queryClient.setQueryData(
      ['selected-device'],
      () => response.data?.find((device) => device.is_active)?.id,
    );
  }

  if (response.data.length === 1) {
    queryClient.setQueryData(['selected-device'], () => response.data[0].id);
  }

  return response;
};

const queryFunction = async () => {
  const accessToken = await getSpotifyAccessToken();

  return (await getDevices(accessToken)).devices;
};

export default useDevices;
