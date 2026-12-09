'use client';

import { useSignOut } from '@/components/auth/auth-buttons';
import Button from '@/components/ui/button';

const SignOutButton = () => {
  const signOut = useSignOut();

  return (
    <Button variant='outline' size='sm' shape='pill' onClick={() => signOut()}>
      Sign out
    </Button>
  );
};

export default SignOutButton;
