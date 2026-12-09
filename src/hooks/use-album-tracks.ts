import { queryOptions, useQuery } from '@tanstack/react-query';

import getAlbumTracks from '@/lib/spotify-api/get-album-tracks';

// Track lists do not change, so they are fetched once per album.
export const albumTracksQueryOptions = (albumId: string) =>
  queryOptions({
    queryKey: ['album-tracks', albumId],
    queryFn: () => getAlbumTracks(albumId),
    staleTime: Infinity,
  });

const useAlbumTracks = (albumId: string) =>
  useQuery(albumTracksQueryOptions(albumId));

export default useAlbumTracks;
