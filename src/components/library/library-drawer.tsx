'use client';

import { ArchiveIcon } from '@radix-ui/react-icons';

import { buttonVariants } from '@/components/ui/button';
import { Drawer, DrawerSheet, DrawerTrigger } from '@/components/ui/drawer';
import Library from '@/components/library/library';

const LibraryDrawer = () => (
  <Drawer>
    <DrawerTrigger
      aria-label='Open library'
      className={buttonVariants({
        className: 'flex items-center justify-center px-3 sm:hidden',
      })}
    >
      <ArchiveIcon className='size-5' />
    </DrawerTrigger>
    <DrawerSheet title='Library'>
      <Library />
    </DrawerSheet>
  </Drawer>
);

export default LibraryDrawer;
