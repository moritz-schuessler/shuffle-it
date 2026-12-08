'use client';

import { useDeferredValue, useEffect, useState } from 'react';
import { useInView } from 'react-intersection-observer';
import { Toggle } from '@base-ui/react/toggle';
import { ToggleGroup } from '@base-ui/react/toggle-group';

import Input from '@/components/ui/input';
import LibraryAlbum from '@/components/library/library-album';
import useLibrary from '@/hooks/use-library';
import { useQueue } from '@/hooks/use-queue';
import { matchesAlbumQuery } from '@/lib/search';

const typeFilters = [
  { value: 'all', label: 'All' },
  { value: 'album', label: 'Albums' },
  { value: 'single', label: 'Singles' },
] as const;

type TypeFilter = (typeof typeFilters)[number]['value'];

const matchesType = (album: Album, filter: TypeFilter) => {
  if (filter === 'all') {
    return true;
  }

  return filter === 'single'
    ? album.album_type === 'single'
    : album.album_type !== 'single';
};

const Library = () => {
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const searchQuery = useDeferredValue(query.trim());
  const isSearching = searchQuery !== '';

  const {
    data,
    error,
    status,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useLibrary();
  const { entries } = useQueue();

  const { ref, inView } = useInView({ rootMargin: '100%' });

  // Scrolling loads page by page; a search needs the whole library because
  // Spotify cannot search saved albums.
  useEffect(() => {
    if ((inView || isSearching) && hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [inView, isSearching, hasNextPage, isFetchingNextPage, fetchNextPage]);

  const queuedAlbumIds = new Set(entries.map((entry) => entry.album.id));
  const albums = data?.pages.flatMap((page) =>
    page.items.flatMap((item) => (item ? [item.album] : [])),
  );
  const totalAlbums = data?.pages[0]?.total ?? 0;
  const visibleAlbums = albums?.filter(
    (album) =>
      matchesType(album, typeFilter) && matchesAlbumQuery(album, searchQuery),
  );

  return (
    <div className='flex min-h-0 flex-1 flex-col gap-half'>
      <div className='flex flex-col gap-half px-default'>
        <Input
          type='search'
          value={query}
          onValueChange={setQuery}
          placeholder='Search albums or artists'
          aria-label='Search library'
        />
        <ToggleGroup
          value={[typeFilter]}
          onValueChange={(values) => {
            const [next] = values as TypeFilter[];

            if (next) {
              setTypeFilter(next);
            }
          }}
          aria-label='Filter by type'
          className='flex gap-half'
        >
          {typeFilters.map((filter) => (
            <Toggle
              key={filter.value}
              value={filter.value}
              className='rounded-md bg-button px-3 py-1 text-sm hover:bg-hover-100 data-pressed:bg-button-secondary data-pressed:text-black'
            >
              {filter.label}
            </Toggle>
          ))}
        </ToggleGroup>
      </div>
      <div className='min-h-0 flex-1 overflow-y-auto px-half'>
        {status === 'pending' && (
          <p className='p-half text-foreground-200'>Loading library...</p>
        )}
        {status === 'error' && (
          <p className='p-half text-foreground-200'>{error.message}</p>
        )}
        {visibleAlbums && (
          <ul>
            {visibleAlbums.map((album) => (
              <li key={album.id}>
                <LibraryAlbum
                  album={album}
                  isQueued={queuedAlbumIds.has(album.id)}
                />
              </li>
            ))}
          </ul>
        )}
        {visibleAlbums?.length === 0 && !hasNextPage && (
          <p className='p-half text-foreground-200'>No albums found.</p>
        )}
        {hasNextPage && (
          <p ref={ref} className='p-half text-sm text-foreground-200'>
            {isSearching
              ? `Searching... ${albums?.length ?? 0} of ${totalAlbums} albums loaded`
              : 'Loading more...'}
          </p>
        )}
      </div>
    </div>
  );
};

export default Library;
