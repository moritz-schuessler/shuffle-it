import { SignOutButton } from '@/components/auth/auth-buttons';
import getSession from '@/lib/auth/session';
import { buttonVariants } from '@/components/ui/button';
import Link from 'next/link';

const Navbar = async () => {
  const session = await getSession();

  return (
    <nav className='flex items-center justify-between'>
      <Link href={'/'} className={buttonVariants({ variant: 'ghost' })}>
        <h1>Shuffle-it</h1>
      </Link>
      {session && <SignOutButton>Sign out</SignOutButton>}
    </nav>
  );
};

export default Navbar;
