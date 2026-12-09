import Image from 'next/image';

import { SignInButton } from '@/components/auth/auth-buttons';
import Footer from '@/components/footer';
import { buttonVariants } from '@/components/ui/button';

const readmeUrl = 'https://github.com/moritz-schuessler/shuffle-it#readme';

const selfHostingSteps = [
  'Create an app in the Spotify developer dashboard',
  'Add your Spotify keys and app URL to the environment',
  'Build and run it on any Node.js host',
];

const SignIn = () => {
  return (
    <div className='flex min-h-0 flex-1 gap-4 p-4'>
      <div className='flex min-h-0 flex-1 flex-col overflow-y-auto'>
        <div className='mx-auto flex w-full max-w-5xl flex-1 flex-col gap-14 px-1 py-4 sm:px-4 sm:py-8'>
          <header className='flex'>
            <div className='flex items-center gap-2.5'>
              <Image
                src='/icon.svg'
                alt=''
                width={36}
                height={36}
                unoptimized
                className='size-9 rounded-full'
              />
              <span className='text-2xl font-semibold tracking-tight'>
                shuffle-it
              </span>
            </div>
          </header>
          <div className='flex flex-col items-start gap-5'>
            <h1 className='text-5xl leading-none font-semibold tracking-tighter sm:text-7xl lg:text-6xl xl:text-7xl'>
              Shuffle whole albums.
            </h1>
            <p className='max-w-xl text-lg leading-relaxed text-muted'>
              shuffle-it picks whole albums from your saved Spotify library
              until your queue reaches a goal: ten tracks, two hours or three
              records.
            </p>
          </div>
          {/* Next to the side pane the column is narrow, so the cards stack
              until there is room again. Side by side they share rows via
              subgrid, so both actions line up at the same height. */}
          <div className='grid gap-4 md:grid-cols-2 lg:grid-cols-1 2xl:grid-cols-2'>
            <section className='row-span-4 grid grid-rows-subgrid gap-y-4 rounded-3xl border border-border bg-surface p-6 sm:p-7'>
              <div className='flex flex-col gap-2'>
                <span className='text-xs font-medium tracking-wide text-muted uppercase'>
                  Invited
                </span>
                <h2 className='text-2xl font-semibold tracking-tight'>
                  Have access?
                </h2>
                <p className='text-[15px] leading-relaxed text-muted'>
                  This is a private instance. Spotify lets hobby apps serve only
                  five accounts the owner adds by hand, so signing in works only
                  if you were invited.
                </p>
              </div>
              <div />
              <SignInButton className='self-end' />
              <p className='text-[13px] leading-snug text-muted'>
                Needs Spotify Premium and an open Spotify app.
              </p>
            </section>
            <section className='row-span-4 grid grid-rows-subgrid gap-y-4 rounded-3xl border border-border bg-surface p-6 sm:p-7'>
              <div className='flex flex-col gap-2'>
                <span className='text-xs font-medium tracking-wide text-muted uppercase'>
                  Open source
                </span>
                <h2 className='text-2xl font-semibold tracking-tight'>
                  Host your own
                </h2>
                <p className='text-[15px] leading-relaxed text-muted'>
                  Run shuffle-it with your own Spotify developer app. You and up
                  to four friends can use it.
                </p>
                <ol className='mt-3 flex flex-col gap-3 text-[15px]'>
                  {selfHostingSteps.map((step, index) => (
                    <li key={step} className='flex gap-3'>
                      <span className='flex size-6 shrink-0 items-center justify-center rounded-full bg-chip text-xs font-semibold text-subtle'>
                        {index + 1}
                      </span>
                      <span className='text-subtle'>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
              <div />
              <a
                href={readmeUrl}
                target='_blank'
                rel='noreferrer'
                className={buttonVariants({
                  variant: 'outline',
                  size: 'lg',
                  shape: 'pill',
                  className: 'w-full self-end font-semibold',
                })}
              >
                Setup guide on GitHub
              </a>
              <p className='text-[13px] leading-snug text-muted'>
                Takes about ten minutes to set up.
              </p>
            </section>
          </div>
          <div className='mt-auto'>
            <Footer />
          </div>
        </div>
      </div>
      <div
        aria-hidden
        className='hidden flex-1 rounded-3xl bg-surface lg:block'
      />
    </div>
  );
};

export default SignIn;
