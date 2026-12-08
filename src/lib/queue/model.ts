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
}

export interface QueueBlock {
  key: string;
  album: QueueAlbum;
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

export const createAlbumEntries = (album: Album): QueueEntry[] => {
  const groupKey = createKey();
  const queueAlbum = toQueueAlbum(album);

  return album.tracks.items.map((track) => ({
    key: createKey(),
    groupKey,
    uri: track.uri,
    durationMs: track.duration_ms,
    album: queueAlbum,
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
