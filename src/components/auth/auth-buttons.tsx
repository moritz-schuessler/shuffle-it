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
        'flex h-[50px] w-full items-center justify-center gap-3 rounded-full bg-foreground px-6 text-base font-semibold text-background transition-colors hover:bg-white/90 focus-visible:ring-2 focus-visible:ring-faint focus-visible:outline-none',
        className,
      )}
    >
      {/* Spotify allows its black logo on light backgrounds; a green button
          would look like Spotify's own interface. */}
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
