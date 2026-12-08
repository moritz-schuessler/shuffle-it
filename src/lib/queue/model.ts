import type { Album } from '@/lib/spotify-api/schemas';

// Random albums came from fill up or the random button; re-roll replaces them.
export type QueueSource = 'manual' | 'random';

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
  source: QueueSource;
}

export interface QueueBlock {
  key: string;
  album: QueueAlbum;
  source: QueueSource;
  entries: QueueEntry[];
  durationMs: number;
}

export interface QueueTotals {
  albumCount: number;
  trackCount: number;
  durationMs: number;
}

const createKey = () => crypto.randomUUID();

const toQueueAlbum = (album: Album): QueueAlbum => ({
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
  source: QueueSource,
): QueueEntry[] => {
  const groupKey = createKey();
  const queueAlbum = toQueueAlbum(album);

  return album.tracks.items.map((track) => ({
    key: createKey(),
    groupKey,
    uri: track.uri,
    durationMs: track.duration_ms,
    album: queueAlbum,
    source,
  }));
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
      source: entry.source,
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

  if (from === -1 || to < 0 || to >= blocks.length) {
    return entries;
  }

  const reordered = [...blocks];
  [reordered[from], reordered[to]] = [reordered[to], reordered[from]];

  return reordered.flatMap((block) => block.entries);
};

export const shuffleBlocks = (entries: QueueEntry[]) => {
  const blocks = groupIntoBlocks(entries);

  for (let i = blocks.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [blocks[i], blocks[j]] = [blocks[j], blocks[i]];
  }

  return blocks.flatMap((block) => block.entries);
};
