import spotifyRequest from '@/lib/spotify-api/client';

type PlaybackTarget =
  { uris: string[] } | { context_uri: string; offset: { position: number } };

export const startPlayback = (deviceId: string, target: PlaybackTarget) =>
  spotifyRequest('/me/player/play', {
    method: 'PUT',
    query: { device_id: deviceId },
    body: target,
  });

export const addToPlaybackQueue = (deviceId: string, uri: string) =>
  spotifyRequest('/me/player/queue', {
    method: 'POST',
    query: { device_id: deviceId, uri },
  });
