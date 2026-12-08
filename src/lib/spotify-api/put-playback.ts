import spotifyRequest from '@/lib/spotify-api/client';

const putPlayback = (uris: string[], deviceId: string) =>
  spotifyRequest('/me/player/play', {
    method: 'PUT',
    query: { device_id: deviceId },
    body: { uris },
  });

export default putPlayback;
