import type {
  Album,
  AlbumInfo,
  PlaylistTrack,
} from '@/lib/spotify-api/schemas';

// How an album got into the queue. It never changes and is shown as info.
export type QueueOrigin = 'library' | 'random';

interface AlbumMarks {
  origin: QueueOrigin;
  // Locked albums stay on re-roll; unlocked ones get replaced. Random albums
  // start unlocked, albums picked from the library start locked.
  isLocked: boolean;
}

export interface QueueAlbum {
  id: string;
  name: string;
  artists: string[];
  imageUrl?: string;
  totalTracks: number;
}

export interface QueueEntry {
  key: string;
  groupKey: string;
  uri: string;
  durationMs: number;
  album: QueueAlbum;
  origin: QueueOrigin;
  isLocked: boolean;
  // In playlist mode: already part of the Spotify playlist. New entries wait
  // for Append or Play.
  synced: boolean;
}

export interface QueueBlock {
  key: string;
  album: QueueAlbum;
  origin: QueueOrigin;
  isLocked: boolean;
  synced: boolean;
  entries: QueueEntry[];
  durationMs: number;
}

export interface QueueTotals {
  albumCount: number;
  trackCount: number;
  durationMs: number;
}

const createKey = () => crypto.randomUUID();

const toQueueAlbum = (album: AlbumInfo): QueueAlbum => ({
  id: album.id,
  name: album.name,
  artists: album.artists.map((artist) => artist.name),
  imageUrl: album.images[0]?.url,
  totalTracks: album.total_tracks,
});

export type FillUnit = 'albums' | 'tracks' | 'time';

export interface FillTarget {
  unit: FillUnit;
  // Minutes for time, otherwise a count.
  value: number;
}

export const createAlbumEntries = (
  album: Album,
  origin: QueueOrigin,
): QueueEntry[] => {
  const groupKey = createKey();
  const queueAlbum = toQueueAlbum(album);

  return album.tracks.items.map((track) => ({
    key: createKey(),
    groupKey,
    uri: track.uri,
    durationMs: track.duration_ms,
    album: queueAlbum,
    origin,
    isLocked: origin === 'library',
    synced: false,
  }));
};

// The playlist only stores tracks, so consecutive tracks of one album form a
// block again. Origin and lock are only known for albums this browser queued
// before; anything else counts as picked from the library.
const entriesFromPlaylist = (
  tracks: PlaylistTrack[],
  marksByAlbumId: Map<string, AlbumMarks>,
): QueueEntry[] => {
  let groupKey = '';

  return tracks.map((track, index) => {
    if (tracks[index - 1]?.album.id !== track.album.id) {
      groupKey = `playlist-${index}-${track.album.id}`;
    }

    return {
      key: `playlist-${index}-${track.uri}`,
      groupKey,
      uri: track.uri,
      durationMs: track.duration_ms,
      album: toQueueAlbum(track.album),
      ...(marksByAlbumId.get(track.album.id) ?? {
        origin: 'library',
        isLocked: true,
      }),
      synced: true,
    };
  });
};

export const mergePlaylistIntoQueue = (
  entries: QueueEntry[],
  tracks: PlaylistTrack[],
) => {
  const marksByAlbumId = new Map<string, AlbumMarks>(
    entries.map((entry) => [
      entry.album.id,
      { origin: entry.origin, isLocked: entry.isLocked },
    ]),
  );

  return [
    ...entriesFromPlaylist(tracks, marksByAlbumId),
    ...entries.filter((entry) => !entry.synced),
  ];
};

// Only consecutive entries form a block, so an album that was split by
// reordering shows up as separate blocks.
export const groupIntoBlocks = (entries: QueueEntry[]): QueueBlock[] => {
  const blocks: QueueBlock[] = [];

  for (const entry of entries) {
    const lastBlock = blocks[blocks.length - 1];

    if (lastBlock?.key === entry.groupKey) {
      lastBlock.entries.push(entry);
      lastBlock.durationMs += entry.durationMs;
      continue;
    }

    blocks.push({
      key: entry.groupKey,
      album: entry.album,
      origin: entry.origin,
      isLocked: entry.isLocked,
      synced: entry.synced,
      entries: [entry],
      durationMs: entry.durationMs,
    });
  }

  return blocks;
};

export const getQueueTotals = (blocks: QueueBlock[]): QueueTotals => ({
  albumCount: blocks.length,
  trackCount: blocks.reduce((sum, block) => sum + block.entries.length, 0),
  durationMs: blocks.reduce((sum, block) => sum + block.durationMs, 0),
});

const getFillCurrent = (totals: QueueTotals, unit: FillUnit) => {
  switch (unit) {
    case 'albums':
      return totals.albumCount;
    case 'tracks':
      return totals.trackCount;
    case 'time':
      return totals.durationMs / 60_000;
  }
};

export const getFillProgress = (totals: QueueTotals, target: FillTarget) =>
  Math.min(getFillCurrent(totals, target.unit) / target.value, 1);

export const isFillTargetReached = (totals: QueueTotals, target: FillTarget) =>
  getFillProgress(totals, target) >= 1;

export const moveBlock = (
  entries: QueueEntry[],
  groupKey: string,
  offset: -1 | 1,
) => {
  const blocks = groupIntoBlocks(entries);
  const from = blocks.findIndex((block) => block.key === groupKey);
  const to = from + offset;

  // Blocks stay on their side of the playlist boundary.
  if (
    from === -1 ||
    to < 0 ||
    to >= blocks.length ||
    blocks[from].synced !== blocks[to].synced
  ) {
    return entries;
  }

  const reordered = [...blocks];
  [reordered[from], reordered[to]] = [reordered[to], reordered[from]];

  return reordered.flatMap((block) => block.entries);
};

// Drag and drop: moves a block to the position of another block. Like
// moveBlock, a block cannot cross the playlist boundary.
export const moveBlockTo = (
  entries: QueueEntry[],
  groupKey: string,
  targetKey: string,
) => {
  const blocks = groupIntoBlocks(entries);
  const from = blocks.findIndex((block) => block.key === groupKey);
  const to = blocks.findIndex((block) => block.key === targetKey);

  if (from === -1 || to === -1 || blocks[from].synced !== blocks[to].synced) {
    return entries;
  }

  const reordered = [...blocks];
  const [moved] = reordered.splice(from, 1);
  reordered.splice(to, 0, moved);

  return reordered.flatMap((block) => block.entries);
};

// Adds a missing track back into its block, at its position in album order.
// The new entry takes origin, lock and sync state from the block, so in
// playlist mode the sync writes it to the playlist.
export const addTrackToBlock = (
  entries: QueueEntry[],
  groupKey: string,
  track: { uri: string; durationMs: number },
  albumOrder: string[],
) => {
  const blockEntries = entries.filter((entry) => entry.groupKey === groupKey);

  if (
    blockEntries.length === 0 ||
    blockEntries.some((entry) => entry.uri === track.uri)
  ) {
    return entries;
  }

  const rank = (uri: string) => {
    const index = albumOrder.indexOf(uri);
    return index === -1 ? Infinity : index;
  };
  const added: QueueEntry = {
    ...blockEntries[0],
    key: createKey(),
    uri: track.uri,
    durationMs: track.durationMs,
  };
  const next = blockEntries.find((entry) => rank(entry.uri) > rank(track.uri));
  const insertAt = next
    ? entries.indexOf(next)
    : entries.indexOf(blockEntries[blockEntries.length - 1]) + 1;

  return [...entries.slice(0, insertAt), added, ...entries.slice(insertAt)];
};

const shuffle = <Item>(items: Item[]) => {
  const shuffled = [...items];

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  return shuffled;
};

// Synced and new blocks are shuffled separately so the playlist boundary
// stays intact.
export const shuffleBlocks = (entries: QueueEntry[]) => {
  const blocks = groupIntoBlocks(entries);

  return [
    ...shuffle(blocks.filter((block) => block.synced)),
    ...shuffle(blocks.filter((block) => !block.synced)),
  ].flatMap((block) => block.entries);
};
