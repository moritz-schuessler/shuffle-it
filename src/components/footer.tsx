import Link from 'next/link';

const linkClass =
  'rounded outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-faint';

const Footer = () => {
  return (
    <footer className='flex flex-wrap justify-between gap-x-6 gap-y-3 text-sm text-muted'>
      <div className='flex flex-wrap gap-5'>
        <Link
          href='https://moritzschuessler.dev/'
          target='_blank'
          className={linkClass}
        >
          © {new Date().getFullYear()} moritzschuessler
        </Link>
        <Link href='/privacy' className={linkClass}>
          Privacy
        </Link>
        <Link
          href='https://github.com/moritz-schuessler/shuffle-it'
          target='_blank'
          className={linkClass}
        >
          GitHub
        </Link>
      </div>
      <span>Not affiliated with Spotify.</span>
    </footer>
  );
};

export default Footer;
