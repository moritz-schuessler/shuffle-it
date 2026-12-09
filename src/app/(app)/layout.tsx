import { ReactNode } from 'react';

import '@/globals.css';
import Navbar from '@/components/navbar';
import getSession from '@/lib/auth/session';

interface Props {
  children: ReactNode;
  shuffle: ReactNode;
  library: ReactNode;
  signin: ReactNode;
}

const AppLayout = async ({ children, shuffle, library, signin }: Props) => {
  const session = await getSession();

  if (!session) {
    return signin;
  }

  return (
    <div className='flex min-h-0 flex-1 flex-col px-0 pt-2 lg:gap-4 lg:px-6 lg:pb-6'>
      <div className='px-2 lg:px-0'>
        <Navbar />
      </div>
      {children}
      <div className='flex min-h-0 flex-1 gap-4'>
        {shuffle}
        {library}
      </div>
    </div>
  );
};

export default AppLayout;
