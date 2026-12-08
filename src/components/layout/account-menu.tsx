'use client';

import { Menu } from '@base-ui/react/menu';
import { ExitIcon } from '@radix-ui/react-icons';

import { useSignOut } from '@/components/auth/auth-buttons';

interface Props {
  name: string;
  email: string;
}

const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

const AccountMenu = ({ name, email }: Props) => {
  const signOut = useSignOut();

  return (
    <Menu.Root>
      <Menu.Trigger
        aria-label='Account'
        className='flex size-11 items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-faint'
      >
        <span className='flex size-8 items-center justify-center rounded-full bg-[#3a3a3a] text-[13px] font-semibold'>
          {initialsOf(name) || '?'}
        </span>
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner sideOffset={4} align='end' className='z-50'>
          <Menu.Popup className='min-w-56 origin-(--transform-origin) rounded-2xl border border-border bg-sheet p-1.5 shadow-2xl transition-[opacity,scale] duration-150 outline-none data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0'>
            <div className='flex flex-col px-3 py-2'>
              <span className='truncate text-sm font-medium'>{name}</span>
              <span className='truncate text-xs text-muted'>{email}</span>
            </div>
            <Menu.Separator className='my-1 h-px bg-border' />
            <Menu.Item
              onClick={() => signOut()}
              className='flex h-10 cursor-default items-center gap-2 rounded-xl px-3 text-sm outline-none select-none data-highlighted:bg-white/5'
            >
              <ExitIcon aria-hidden />
              Sign out
            </Menu.Item>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
};

export default AccountMenu;
