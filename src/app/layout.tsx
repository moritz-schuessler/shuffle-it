import { ReactNode } from 'react';
import type { Metadata } from 'next';
import { GeistSans } from 'geist/font/sans';

import { Toaster } from 'sonner';

import '@/globals.css';
import Providers from '@/app/providers';

interface Props {
  children: ReactNode;
}

const metadata: Metadata = {
  title: 'Shuffle-it',
  description:
    'Alternative Spotify-UI that adds functionality to shuffle saved albums',
};

const RootLayout = async ({ children }: Props) => {
  return (
    <Providers>
      <html lang='en' className='bg-background text-foreground'>
        <body className={`${GeistSans.className} overscroll-none`}>
          <div className='flex h-dvh flex-col'>{children}</div>
          {/* On phones the offset keeps toasts above the playback bar. */}
          <Toaster
            theme='dark'
            position='bottom-center'
            mobileOffset={{ bottom: 148 }}
            richColors
          />
        </body>
      </html>
    </Providers>
  );
};

export { metadata };
export default RootLayout;
