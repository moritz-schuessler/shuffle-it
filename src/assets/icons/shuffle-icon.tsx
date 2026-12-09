interface Props {
  className?: string;
}

const ShuffleIcon = ({ className }: Props) => (
  <svg
    viewBox='0 0 24 24'
    fill='none'
    stroke='currentColor'
    strokeWidth='1.8'
    strokeLinecap='round'
    strokeLinejoin='round'
    aria-hidden='true'
    className={className}
  >
    <path d='M16 3h5v5' />
    <path d='M4 20 21 3' />
    <path d='M21 16v5h-5' />
    <path d='M15 15l6 6' />
    <path d='M4 4l5 5' />
  </svg>
);

export default ShuffleIcon;
