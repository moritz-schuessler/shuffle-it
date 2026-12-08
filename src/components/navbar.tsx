import { SignOutButton } from '@/components/auth/auth-buttons';
import getSession from '@/lib/auth/session';
import Button from '@/components/ui/button';
import Link from 'next/link';

const Navbar = async () => {
  const session = await getSession();

  return (
    <nav className='flex items-center justify-between'>
      <Button variant='ghost' asChild>
        <Link href={'/'}>
          <h1>Shuffle-it</h1>
        </Link>
      </Button>
      {session && <SignOutButton>Sign out</SignOutButton>}
    </nav>
  );
};

export default Navbar;
