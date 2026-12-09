import { useQueue } from '@/hooks/use-queue';
import { formatCount, formatDuration } from '@/lib/format';

const QueueSummary = () => {
  const { totals } = useQueue();

  return (
    <section
      aria-label='Queue summary'
      className='flex flex-col gap-0.5 px-0.5'
    >
      <span className='text-2xl font-semibold tracking-tight tabular-nums lg:text-[28px]'>
        {formatDuration(totals.durationMs)}
      </span>
      <span className='text-[13px] text-muted lg:text-sm'>
        {formatCount(totals.albumCount, 'album')} ·{' '}
        {formatCount(totals.trackCount, 'track')}
      </span>
    </section>
  );
};

export default QueueSummary;
