import Image from 'next/image';
import Link from 'next/link';

import AccountMenu from '@/components/layout/account-menu';
import getSession from '@/lib/auth/session';

const Navbar = async () => {
  const session = await getSession();

  return (
    <header className='flex shrink-0 items-center justify-between py-1 pr-0 pl-2'>
      <Link
        href='/'
        className='flex items-center gap-2 rounded-xl px-2 py-2 outline-none focus-visible:ring-2 focus-visible:ring-faint'
      >
        <Image
          src='/icon.svg'
          alt=''
          width={24}
          height={24}
          unoptimized
          className='size-6 rounded-full'
        />
        <span className='text-[17px] font-semibold tracking-tight'>
          shuffle-it
        </span>
      </Link>
      {session && (
        <AccountMenu name={session.user.name} email={session.user.email} />
      )}
    </header>
  );
};

export default Navbar;
