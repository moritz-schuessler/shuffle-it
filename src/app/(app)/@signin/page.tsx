import Image from 'next/image';

import { SignInButton } from '@/components/auth/auth-buttons';
import Footer from '@/components/footer';

const SignIn = () => {
  return (
    <div className='flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4 lg:flex-row'>
      <main className='flex flex-col justify-between gap-16 px-4 py-6 sm:px-8 lg:min-h-0 lg:flex-1'>
        <div className='flex items-center gap-2.5'>
          <Image
            src='/icon.svg'
            alt=''
            width={28}
            height={28}
            unoptimized
            className='size-7 rounded-full'
          />
          <span className='text-xl font-semibold tracking-tight'>
            shuffle-it
          </span>
        </div>
        <div className='flex max-w-[500px] flex-col gap-7'>
          <h1 className='text-5xl leading-none font-semibold tracking-tighter sm:text-6xl'>
            Shuffle whole albums.
          </h1>
          <p className='text-lg leading-relaxed text-muted'>
            shuffle-it picks albums from your saved library until your queue
            reaches a goal: ten tracks, two hours or three records.
          </p>
          <div className='flex flex-col items-start gap-3.5'>
            <SignInButton />
            <p className='text-sm leading-normal text-muted'>
              Requires Spotify Premium and the Spotify app open on one of your
              devices.
            </p>
          </div>
        </div>
        <Footer />
      </main>
      <div
        aria-hidden
        className='min-h-64 flex-1 rounded-3xl bg-surface lg:min-h-0'
      />
    </div>
  );
};

export default SignIn;
