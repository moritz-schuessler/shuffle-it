import spotifyRequest from '@/lib/spotify-api/client';
import { devicesSchema } from '@/lib/spotify-api/schemas';

const getDevices = async () => {
  const { devices } = await spotifyRequest('/me/player/devices', {
    schema: devicesSchema,
  });

  // Devices without an id (e.g. restricted ones) cannot be targeted.
  return devices.flatMap((device) =>
    device.id ? [{ ...device, id: device.id }] : [],
  );
};

export default getDevices;
