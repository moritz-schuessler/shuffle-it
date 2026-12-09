'use client';

import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import classNames from 'classnames';

import SpotifyIcon from '@/assets/icons/spotify-icon';
import { authClient, signInWithSpotify } from '@/lib/auth/auth-client';

const SignInButton = ({ className }: { className?: string }) => {
  return (
    <button
      type='button'
      onClick={() => signInWithSpotify()}
      className={classNames(
        'flex h-[50px] w-full items-center justify-center gap-3 rounded-full bg-spotify px-6 text-base font-semibold text-black transition-colors hover:bg-[#3be477] focus-visible:ring-2 focus-visible:ring-foreground focus-visible:outline-none',
        className,
      )}
    >
      <SpotifyIcon color='black' />
      Continue with Spotify
    </button>
  );
};

const useSignOut = () => {
  const router = useRouter();
  const queryClient = useQueryClient();

  return async () => {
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
};

export { SignInButton, useSignOut };
