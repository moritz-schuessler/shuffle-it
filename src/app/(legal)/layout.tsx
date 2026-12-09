import { ReactNode } from 'react';

import Footer from '@/components/footer';
import Navbar from '@/components/navbar';

interface Props {
  children: ReactNode;
}

const LegalLayout = ({ children }: Props) => {
  return (
    <div className='flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-4 pt-2 pb-6 sm:px-6'>
      <Navbar />
      <main className='flex justify-center text-pretty break-words hyphens-auto'>
        {children}
      </main>
      <Footer />
    </div>
  );
};

export default LegalLayout;
