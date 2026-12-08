interface Props {
  className?: string;
}

const DeviceIcon = ({ className }: Props) => (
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
    <rect x='6' y='3' width='12' height='18' rx='2' />
    <circle cx='12' cy='14' r='3' />
    <path d='M12 7h.01' />
  </svg>
);

export default DeviceIcon;
