import { SignInButton } from '@/components/auth/auth-buttons';
import SpotifyIcon from '@/assets/icons/spotify-icon';

const SignIn = () => {
  return (
    <>
      <main className='flex flex-col justify-center gap-6 p-default sm:w-1/2 sm:max-w-xl sm:shrink-0'>
        <div className='flex flex-col gap-2'>
          <h2 className='text-3xl sm:text-4xl'>Shuffle your saved albums</h2>
          <p className='text-foreground-200'>
            Shuffle-it picks random albums from your Spotify library and plays
            them as one queue.
          </p>
        </div>
        <SignInButton className='flex w-full max-w-xs items-center justify-center gap-2'>
          <SpotifyIcon color='black' />
          Sign in with Spotify
        </SignInButton>
        <p className='text-sm text-foreground-200'>
          Requires Spotify Premium and an open Spotify app on one of your
          devices.
        </p>
      </main>
      <div
        aria-hidden
        className='min-h-32 flex-1 rounded-md bg-background-200'
      />
    </>
  );
};

export default SignIn;
