'use client';

import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';

import SpotifyIcon from '@/assets/icons/spotify-icon';
import { authClient, signInWithSpotify } from '@/lib/auth/auth-client';

const SignInButton = () => {
  return (
    <button
      type='button'
      onClick={() => signInWithSpotify()}
      className='inline-flex h-14 items-center gap-3 rounded-full bg-spotify pr-7 pl-5 text-[17px] font-semibold text-black transition-colors hover:bg-[#3be477] focus-visible:ring-2 focus-visible:ring-foreground focus-visible:outline-none'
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
