import Library from '@/components/library/library';

// On small screens the library opens as a drawer from the queue instead.
const LibrarySidebar = () => {
  return (
    <aside className='hidden min-h-0 shrink-0 flex-col gap-half rounded-md bg-background-200 py-default sm:flex sm:w-80 lg:w-96'>
      <h2 className='px-default text-lg'>Library</h2>
      <Library />
    </aside>
  );
};

export default LibrarySidebar;
