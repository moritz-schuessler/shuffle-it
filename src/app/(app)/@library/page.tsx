import AlbumLibrary from '@/app/(app)/@library/album-library';
import { buttonVariants } from '@/components/ui/button';
import Link from 'next/link';

import { ArchiveIcon } from '@radix-ui/react-icons';

const Albums = async ({
  searchParams,
}: {
  searchParams: Promise<{ library?: string }>;
}) => {
  const library = (await searchParams).library !== undefined;

  if (!library) {
    return (
      <aside className='min-h-fit sm:h-full'>
        <Link
          href='?library'
          className={buttonVariants({
            className:
              'flex h-full justify-center gap-half sm:flex-col sm:justify-start',
          })}
        >
          <ArchiveIcon className='size-6' />
          <div className='sm:[writing-mode:vertical-lr]'>Show Library</div>
        </Link>
      </aside>
    );
  }

  return (
    <aside className='divide-y-2 divide-border overflow-scroll rounded-md bg-background-200 sm:w-full'>
      <div className='flex items-center justify-between p-half'>
        <div className='p-half'>Album Library</div>
        <Link
          href='?'
          className={buttonVariants({
            variant: 'ghost',
            className: 'gap-default',
          })}
        >
          Hide Library
        </Link>
      </div>
      <AlbumLibrary />
    </aside>
  );
};

export default Albums;
