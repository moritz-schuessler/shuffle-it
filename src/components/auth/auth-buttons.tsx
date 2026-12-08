'use client';

import { ButtonHTMLAttributes, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import classNames from 'classnames';

import Button from '@/components/ui/button';
import { authClient, signInWithSpotify } from '@/lib/auth/auth-client';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
}

const SignInButton = ({ children, ...props }: Props) => {
  return (
    <Button
      variant='secondary'
      onClick={() => signInWithSpotify()}
      className={classNames(props.className)}
    >
      {children}
    </Button>
  );
};

const SignOutButton = ({ children, ...props }: Props) => {
  const router = useRouter();
  const queryClient = useQueryClient();

  const signOut = async () => {
    await queryClient.cancelQueries();

    return authClient.signOut({
      fetchOptions: {
        onSuccess: () => {
          queryClient.clear();
          router.refresh();
        },
      },
    });
  };

  return (
    <Button onClick={signOut} className={classNames(props.className)}>
      {children}
    </Button>
  );
};

export { SignInButton, SignOutButton };
