import { ReactNode } from 'react';

import '@/globals.css';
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
    return (
      <div className='flex h-full flex-col gap-default overflow-hidden sm:flex-row'>
        {signin}
      </div>
    );
  }

  return (
    <>
      {children}
      <div className='flex h-full flex-col justify-between gap-half overflow-hidden sm:flex-row'>
        {shuffle}
        {library}
      </div>
    </>
  );
};

export default AppLayout;
