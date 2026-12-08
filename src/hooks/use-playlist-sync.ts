import { useEffect, useRef } from 'react';
import {
  QueryClient,
  queryOptions,
  skipToken,
  useIsMutating,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { toast } from 'sonner';

import usePlaybackMode from '@/hooks/use-playback-mode';
import usePlaylist from '@/hooks/use-playlist';
import {
  getQueueEntries,
  mergePlaylist,
  removeSynced,
  setSynced,
  useQueue,
} from '@/hooks/use-queue';
import type { QueueEntry } from '@/lib/queue/model';
import { SpotifyApiError } from '@/lib/spotify-api/errors';
import {
  addPlaylistItems,
  chunk,
  getPlaylistTracks,
  maxItemsPerRequest,
  setPlaylistItems,
} from '@/lib/spotify-api/playlists';

// All playlist writes share this key and scope: they run one after another,
// and polling and syncing pause while any of them is pending.
export const playlistMutationKey = ['playlist-sync'];
export const playlistMutationScope = { id: 'playlist-sync' };

const pollIntervalMs = 20_000;
const pushDelayMs = 800;

type PlaylistContents = Awaited<ReturnType<typeof getPlaylistTracks>>;

// What the app last saw in the playlist. Read-only when the playlist holds
// items the app cannot show, because writing the queue back would delete
// them.
interface KnownPlaylist {
  uris: string[];
  isReadOnly: boolean;
}

const knownPlaylistQueryOptions = (playlistId: string) =>
  queryOptions({
    queryKey: ['playlist', playlistId, 'known'],
    queryFn: ({ client, queryKey }): KnownPlaylist | null =>
      client.getQueryData(queryKey) ?? null,
    initialData: (): KnownPlaylist | null => null,
    staleTime: Infinity,
    gcTime: Infinity,
  });

// Spotify has no change notifications, and its snapshot ids lag behind
// edits, so the contents themselves are polled and compared.
const playlistTracksQueryOptions = (playlistId: string | undefined) =>
  queryOptions({
    queryKey: ['playlist', playlistId, 'tracks'],
    queryFn: playlistId ? () => getPlaylistTracks(playlistId) : skipToken,
  });

const sameUris = (a: string[], b: string[]) =>
  a.length === b.length && a.every((uri, index) => uri === b[index]);

const toUris = (contents: PlaylistContents) =>
  contents.tracks.map((track) => track.uri);

const getKnown = (queryClient: QueryClient, playlistId: string) =>
  queryClient.getQueryData(knownPlaylistQueryOptions(playlistId).queryKey) ??
  null;

const setKnown = (
  queryClient: QueryClient,
  playlistId: string,
  contents: PlaylistContents,
) => {
  const known: KnownPlaylist = {
    uris: toUris(contents),
    isReadOnly: contents.hasUnsupportedItems,
  };

  queryClient.setQueryData(
    knownPlaylistQueryOptions(playlistId).queryKey,
    known,
  );
};

const applyPlaylist = (
  queryClient: QueryClient,
  playlistId: string,
  contents: PlaylistContents,
) => {
  mergePlaylist(queryClient, contents.tracks);
  setKnown(queryClient, playlistId, contents);
};

// Cancels polls that may have started before a write, so their old contents
// cannot arrive afterwards.
const fetchFreshContents = async (
  queryClient: QueryClient,
  playlistId: string,
) => {
  const options = playlistTracksQueryOptions(playlistId);

  await queryClient.cancelQueries({ queryKey: options.queryKey });

  return queryClient.fetchQuery({ ...options, staleTime: 0 });
};

// After the app wrote to the playlist: if Spotify holds exactly what was
// written, the queue is already right and keeps edits made in the meantime.
// Anything else means a change from elsewhere, and Spotify wins.
const refreshAfterWrite = async (
  queryClient: QueryClient,
  playlistId: string,
  expectedUris: string[],
) => {
  let contents: PlaylistContents;

  try {
    contents = await fetchFreshContents(queryClient, playlistId);
  } catch {
    // The write succeeded, so its result is the best known state; the next
    // poll catches up with anything else.
    const known: KnownPlaylist = {
      uris: expectedUris,
      isReadOnly: getKnown(queryClient, playlistId)?.isReadOnly ?? false,
    };

    queryClient.setQueryData(
      knownPlaylistQueryOptions(playlistId).queryKey,
      known,
    );
    return;
  }

  if (sameUris(toUris(contents), expectedUris)) {
    setKnown(queryClient, playlistId, contents);
    return;
  }

  applyPlaylist(queryClient, playlistId, contents);
};

const keysOf = (entries: QueueEntry[]) =>
  new Set(entries.map((entry) => entry.key));

// Writes in chunks of 100 (Spotify's limit). If a chunk fails, entries that
// did not reach the playlist go back to "new" instead of vanishing when the
// playlist is read again.
export const writeToPlaylist = async (
  queryClient: QueryClient,
  playlistId: string,
  entries: QueueEntry[],
  mode: 'replace' | 'append',
) => {
  const expectedUris =
    mode === 'replace'
      ? []
      : [...(getKnown(queryClient, playlistId)?.uris ?? [])];
  const chunks = chunk(entries, maxItemsPerRequest);
  const written: QueueEntry[] = [];

  try {
    if (mode === 'replace' && chunks.length === 0) {
      await setPlaylistItems(playlistId, []);
    }

    for (let index = 0; index < chunks.length; index++) {
      const part = chunks[index];
      const uris = part.map((entry) => entry.uri);

      if (mode === 'replace' && index === 0) {
        await setPlaylistItems(playlistId, uris);
      } else {
        await addPlaylistItems(playlistId, uris);
      }

      setSynced(queryClient, keysOf(part), true);
      written.push(...part);
      expectedUris.push(...uris);
    }
  } catch (error) {
    // Only once the playlist changed do unwritten entries leave it; if the
    // first replace failed, the playlist and the flags are still as before.
    if (mode === 'append' || written.length > 0) {
      const writtenKeys = keysOf(written);

      setSynced(
        queryClient,
        keysOf(entries.filter((entry) => !writtenKeys.has(entry.key))),
        false,
      );
    }

    // The write error is what the user needs to see; if reading fails too,
    // the next poll catches up.
    await fetchFreshContents(queryClient, playlistId)
      .then((contents) => applyPlaylist(queryClient, playlistId, contents))
      .catch(() => {});
    throw error;
  }

  await refreshAfterWrite(queryClient, playlistId, expectedUris);
};

class PlaylistChangedError extends Error {
  constructor() {
    super('The playlist changed in Spotify. Showing the latest version.');
    this.name = 'PlaylistChangedError';
  }
}

// Spotify wins: if the playlist changed since the app last saw it, the local
// edit is dropped. Spotify has no conditional replace, so a change in the
// moment between this check and the write can still be overwritten.
const pushSyncedEntries = async (
  queryClient: QueryClient,
  playlistId: string,
) => {
  const known = getKnown(queryClient, playlistId);
  const contents = await fetchFreshContents(queryClient, playlistId);

  if (
    !known ||
    contents.hasUnsupportedItems ||
    !sameUris(toUris(contents), known.uris)
  ) {
    applyPlaylist(queryClient, playlistId, contents);
    throw new PlaylistChangedError();
  }

  const synced = getQueueEntries(queryClient).filter((entry) => entry.synced);
  await writeToPlaylist(queryClient, playlistId, synced, 'replace');
};

const reportSyncError = (error: Error) => {
  if (error instanceof PlaylistChangedError) {
    toast.info(error.message);
    return;
  }

  // Spotify errors already get a toast from the global mutation handler.
  if (!(error instanceof SpotifyApiError)) {
    toast.error('Syncing with the playlist failed.');
  }
};

export const useKnownPlaylist = (playlistId: string | undefined) =>
  useQuery({
    ...knownPlaylistQueryOptions(playlistId ?? ''),
    enabled: playlistId !== undefined,
  }).data;

// Keeps the synced part of the queue and the Spotify playlist equal in both
// directions while playlist mode is active.
const usePlaylistSync = () => {
  const queryClient = useQueryClient();
  const { mode } = usePlaybackMode();
  const { data: playlist } = usePlaylist({ enabled: mode === 'playlist' });
  const playlistId = mode === 'playlist' ? playlist?.id : undefined;

  const isBusy = useIsMutating({ mutationKey: playlistMutationKey }) > 0;
  const { data: polled } = useQuery({
    ...playlistTracksQueryOptions(playlistId),
    // Polling pauses during writes; the write reads the result itself.
    refetchInterval: isBusy ? false : pollIntervalMs,
  });
  const known = useKnownPlaylist(playlistId);
  const { entries } = useQueue();

  // A failed push is not retried until the queue or the playlist changes,
  // so a lasting error cannot loop.
  const failedPush = useRef<string | null>(null);

  const { mutate: push } = useMutation({
    mutationKey: playlistMutationKey,
    scope: playlistMutationScope,
    mutationFn: ({ id }: { id: string; signature: string }) =>
      pushSyncedEntries(queryClient, id),
    onError: (error, { signature }) => {
      failedPush.current = signature;
      reportSyncError(error);
    },
  });

  const hasSyncedEntries = entries.some((entry) => entry.synced);

  // Direct mode does not use the playlist, so its tracks leave the queue.
  useEffect(() => {
    if (mode === 'direct' && hasSyncedEntries) {
      removeSynced(queryClient);
    }
  }, [mode, hasSyncedEntries, queryClient]);

  // Entering playlist mode starts from a fresh read; a state remembered from
  // before could differ from the queue and get written back. Declared before
  // the push effect so a push planned in the same commit is dropped again.
  useEffect(() => {
    if (playlistId) {
      queryClient.removeQueries({
        queryKey: knownPlaylistQueryOptions(playlistId).queryKey,
      });
    }
  }, [playlistId, queryClient]);

  const polledUris = polled ? toUris(polled).join(' ') : undefined;
  const knownUris = known?.uris.join(' ');
  const hasRemoteChange =
    polled !== undefined &&
    (known == null ||
      polledUris !== knownUris ||
      polled.hasUnsupportedItems !== known.isReadOnly);
  const shouldApplyRemote =
    playlistId !== undefined && hasRemoteChange && !isBusy;

  useEffect(() => {
    if (shouldApplyRemote && polled) {
      applyPlaylist(queryClient, playlistId, polled);
    }
  }, [shouldApplyRemote, playlistId, polled, queryClient]);

  const syncedUris = entries
    .filter((entry) => entry.synced)
    .map((entry) => entry.uri)
    .join(' ');
  const pushSignature = `${knownUris}|${syncedUris}`;
  const shouldPush =
    playlistId !== undefined &&
    known != null &&
    !known.isReadOnly &&
    syncedUris !== knownUris &&
    !hasRemoteChange &&
    !isBusy;

  // Debounced so several arrow clicks end up in one write.
  useEffect(() => {
    if (!shouldPush || failedPush.current === pushSignature) {
      return;
    }

    const timer = setTimeout(
      () => push({ id: playlistId, signature: pushSignature }),
      pushDelayMs,
    );

    return () => clearTimeout(timer);
  }, [shouldPush, playlistId, pushSignature, push]);
};

export default usePlaylistSync;
