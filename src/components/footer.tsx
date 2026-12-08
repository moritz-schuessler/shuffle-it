import Link from 'next/link';

import { buttonVariants } from '@/components/ui/button';
import GithubIcon from '@/assets/icons/github-icon';
import SpotifyIcon from '@/assets/icons/spotify-icon';

const ghostLink = buttonVariants({ variant: 'ghost' });

const Footer = () => {
  return (
    <footer className='flex items-center justify-between'>
      <div className='flex gap-half'>
        <Link
          href={'https://moritzschuessler.dev/'}
          target='_blank'
          className={ghostLink}
        >
          moritzschuessler © {new Date().getFullYear()}
        </Link>
        <Link
          href={'https://open.spotify.com/'}
          target='_blank'
          className={ghostLink}
        >
          <SpotifyIcon color='white' />
        </Link>
        <Link
          href={'https://github.com/moritz-schuessler/shuffle-it'}
          target='_blank'
          className={ghostLink}
        >
          <GithubIcon color='white' />
        </Link>
      </div>
      <Link href={'/privacy'} className={ghostLink}>
        Privacy
      </Link>
    </footer>
  );
};

export default Footer;
