import Library from '@/components/library/library';

// On small screens the library opens as a drawer from the playback bar.
const LibrarySidebar = () => {
  return (
    <aside
      aria-label='Library'
      className='hidden min-h-0 w-80 shrink-0 flex-col gap-2.5 rounded-2xl border border-border bg-sheet p-4 sm:flex lg:w-96'
    >
      <h2 className='text-lg font-semibold'>Library</h2>
      <Library />
    </aside>
  );
};

export default LibrarySidebar;
