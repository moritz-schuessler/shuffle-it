import classNames from 'classnames';

interface Props {
  label: string;
  className?: string;
}

// Reduced motion keeps a static ring; the label still announces the state.
// `relative` keeps the visually hidden label inside the spinner; otherwise it
// is placed against the page and makes the whole window scroll.
const Spinner = ({ label, className }: Props) => (
  <span
    role='status'
    className={classNames(
      'relative flex items-center justify-center',
      className,
    )}
  >
    <svg
      viewBox='0 0 24 24'
      fill='none'
      aria-hidden='true'
      className='size-5 animate-spin text-muted motion-reduce:animate-none'
    >
      <circle
        cx='12'
        cy='12'
        r='9'
        stroke='currentColor'
        strokeOpacity='0.25'
        strokeWidth='2.5'
      />
      <path
        d='M21 12a9 9 0 0 0-9-9'
        stroke='currentColor'
        strokeWidth='2.5'
        strokeLinecap='round'
      />
    </svg>
    <span className='sr-only'>{label}</span>
  </span>
);

export default Spinner;
