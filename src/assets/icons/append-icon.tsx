interface Props {
  className?: string;
}

const AppendIcon = ({ className }: Props) => (
  <svg
    viewBox='0 0 24 24'
    fill='none'
    stroke='currentColor'
    strokeWidth='2'
    strokeLinecap='round'
    strokeLinejoin='round'
    aria-hidden='true'
    className={className}
  >
    <path d='M4 6h12' />
    <path d='M4 12h12' />
    <path d='M4 18h7' />
    <path d='M18 15v6' />
    <path d='M15 18h6' />
  </svg>
);

export default AppendIcon;
