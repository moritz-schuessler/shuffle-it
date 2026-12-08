import { useState } from 'react';
import { MinusIcon, PlusIcon } from '@radix-ui/react-icons';

import ShuffleLogo from '@/assets/icons/shuffle-logo';
import Button from '@/components/ui/button';
import SegmentedControl from '@/components/ui/segmented-control';
import { useQueue } from '@/hooks/use-queue';
import { useFillQueue } from '@/hooks/use-random-albums';
import { formatCount, formatDuration } from '@/lib/format';
import {
  FillUnit,
  getFillProgress,
  isFillTargetReached,
  QueueTotals,
} from '@/lib/queue/model';

interface UnitConfig {
  step: number;
  min: number;
  max: number;
  format: (value: number) => string;
  current: (totals: QueueTotals) => string;
}

const units: Record<FillUnit, UnitConfig> = {
  albums: {
    step: 1,
    min: 1,
    max: 20,
    format: (value) => formatCount(value, 'album'),
    current: (totals) => formatCount(totals.albumCount, 'album'),
  },
  tracks: {
    step: 5,
    min: 5,
    max: 200,
    format: (value) => formatCount(value, 'track'),
    current: (totals) => formatCount(totals.trackCount, 'track'),
  },
  time: {
    step: 15,
    min: 15,
    max: 600,
    format: (minutes) => formatDuration(minutes * 60_000),
    current: (totals) => formatDuration(totals.durationMs),
  },
};

const unitOptions = [
  { value: 'albums', label: 'Albums' },
  { value: 'tracks', label: 'Tracks' },
  { value: 'time', label: 'Time' },
] as const;

const FillCard = () => {
  const [unit, setUnit] = useState<FillUnit>('time');
  const [values, setValues] = useState<Record<FillUnit, number>>({
    albums: 5,
    tracks: 30,
    time: 120,
  });

  const { blocks, totals } = useQueue();
  const fillMutation = useFillQueue();

  const config = units[unit];
  const target = { unit, value: values[unit] };
  const progress = getFillProgress(totals, target);
  const hasRandomAlbums = blocks.some((block) => block.source === 'random');

  const changeValue = (direction: -1 | 1) => {
    setValues((current) => ({
      ...current,
      [unit]: Math.min(
        config.max,
        Math.max(config.min, current[unit] + direction * config.step),
      ),
    }));
  };

  const isReached = isFillTargetReached(totals, target);

  return (
    <section
      aria-label='Fill up'
      className='flex flex-col gap-3 rounded-2xl border border-border bg-surface p-3.5'
    >
      <div className='flex items-center justify-between gap-2'>
        <h2 className='text-sm font-semibold'>Fill up with random albums</h2>
        <span className='text-xs text-muted'>
          {isReached
            ? 'Goal reached'
            : `${config.current(totals)} of ${config.format(values[unit])}`}
        </span>
      </div>
      <SegmentedControl
        options={unitOptions}
        value={unit}
        onValueChange={setUnit}
        aria-label='Fill up by'
      />
      <div className='flex items-center gap-2'>
        <Button
          variant='outline'
          size='icon'
          onClick={() => changeValue(-1)}
          disabled={values[unit] <= config.min}
          aria-label='Decrease target'
        >
          <MinusIcon className='size-4.5' />
        </Button>
        <span className='flex-1 text-center text-[22px] font-semibold tracking-tight tabular-nums'>
          {config.format(values[unit])}
        </span>
        <Button
          variant='outline'
          size='icon'
          onClick={() => changeValue(1)}
          disabled={values[unit] >= config.max}
          aria-label='Increase target'
        >
          <PlusIcon className='size-4.5' />
        </Button>
      </div>
      <div
        role='progressbar'
        aria-label='Queue fill level'
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress * 100)}
        className='h-1 overflow-hidden rounded-full bg-border'
      >
        <div
          className='h-full rounded-full bg-foreground transition-[width] duration-300'
          style={{ width: `${progress * 100}%` }}
        />
      </div>
      <div className='flex gap-2'>
        <Button
          onClick={() => fillMutation.mutate({ target, reroll: false })}
          disabled={fillMutation.isPending || isReached}
          className='flex-1 text-[15px]'
        >
          <ShuffleLogo className='size-4' />
          Fill up to {config.format(values[unit])}
        </Button>
        <Button
          variant='outline'
          onClick={() => fillMutation.mutate({ target, reroll: true })}
          disabled={fillMutation.isPending || !hasRandomAlbums}
        >
          Re-roll
        </Button>
      </div>
    </section>
  );
};

export default FillCard;
