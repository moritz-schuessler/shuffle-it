'use client';

import { useDeferredValue, useEffect, useState } from 'react';
import { useInView } from 'react-intersection-observer';
import { MagnifyingGlassIcon } from '@radix-ui/react-icons';

import Input from '@/components/ui/input';
import SegmentedControl from '@/components/ui/segmented-control';
import Spinner from '@/components/ui/spinner';
import LibraryAlbum from '@/components/library/library-album';
import useLibrary from '@/hooks/use-library';
import { useQueue } from '@/hooks/use-queue';
import { matchesAlbumQuery } from '@/lib/search';
import type { Album } from '@/lib/spotify-api/schemas';

const typeFilters = [
  { value: 'all', label: 'All' },
  { value: 'album', label: 'Albums' },
  { value: 'single', label: 'Singles & EPs' },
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

  const loadedCount = albums?.length ?? 0;

  return (
    <div className='flex min-h-0 flex-1 flex-col gap-2.5'>
      <Input
        type='search'
        value={query}
        onValueChange={setQuery}
        placeholder={
          totalAlbums > 0
            ? `Search ${totalAlbums} saved albums`
            : 'Search albums or artists'
        }
        aria-label='Search library'
        icon={<MagnifyingGlassIcon className='size-[18px] shrink-0' />}
      />
      <SegmentedControl
        variant='chips'
        options={typeFilters}
        value={typeFilter}
        onValueChange={setTypeFilter}
        aria-label='Filter by type'
      />
      {isSearching && hasNextPage ? (
        <div className='flex flex-col gap-1.5'>
          <span className='text-xs text-muted'>
            Loading library for search · {loadedCount} of {totalAlbums} albums
          </span>
          <div className='h-[3px] overflow-hidden rounded-full bg-border'>
            <div
              className='h-full bg-muted transition-[width]'
              style={{
                width: `${totalAlbums ? (loadedCount / totalAlbums) * 100 : 0}%`,
              }}
            />
          </div>
        </div>
      ) : (
        status === 'success' && (
          <span className='text-xs text-muted'>
            {isSearching || typeFilter !== 'all'
              ? `${visibleAlbums?.length ?? 0} matching albums`
              : `${totalAlbums} saved albums`}
          </span>
        )
      )}
      <div className='-mx-1 min-h-0 flex-1 overflow-y-auto px-1'>
        {status === 'pending' && (
          <Spinner label='Loading library' className='py-8' />
        )}
        {status === 'error' && (
          <p className='py-2 text-sm text-muted'>{error.message}</p>
        )}
        {visibleAlbums && (
          <ul className='flex flex-col gap-1'>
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
          <p className='py-2 text-sm text-muted'>No albums found.</p>
        )}
        {hasNextPage && !isSearching && (
          <div ref={ref}>
            <Spinner label='Loading more albums' className='py-4' />
          </div>
        )}
      </div>
    </div>
  );
};

export default Library;
