'use client';

import { buttonVariants } from '@/components/ui/button';
import { Drawer, DrawerSheet, DrawerTrigger } from '@/components/ui/drawer';
import Library from '@/components/library/library';

const LibraryIcon = () => (
  <svg
    viewBox='0 0 24 24'
    fill='none'
    stroke='currentColor'
    strokeWidth='1.8'
    strokeLinecap='round'
    strokeLinejoin='round'
    aria-hidden='true'
    className='size-5'
  >
    <path d='M4 4v16' />
    <path d='M9 4v16' />
    <path d='M14 4l6 16' />
  </svg>
);

// Phones only; larger screens show the library as a sidebar.
const LibraryDrawer = () => (
  <Drawer>
    <DrawerTrigger
      aria-label='Open library'
      className={buttonVariants({
        variant: 'outline',
        size: 'icon-lg',
        shape: 'pill',
        className: 'border-chip lg:hidden',
      })}
    >
      <LibraryIcon />
    </DrawerTrigger>
    <DrawerSheet title='Library' size='tall'>
      <Library />
    </DrawerSheet>
  </Drawer>
);

export default LibraryDrawer;
