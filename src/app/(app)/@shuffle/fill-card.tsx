import { useState } from 'react';
import { MinusIcon, PlusIcon } from '@radix-ui/react-icons';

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

  return (
    <section className='flex flex-col gap-default rounded-md bg-background-200 p-default'>
      <div className='flex flex-wrap items-center justify-between gap-half'>
        <h2 className='text-lg'>Fill up</h2>
        <SegmentedControl
          options={unitOptions}
          value={unit}
          onValueChange={setUnit}
          aria-label='Fill up by'
        />
      </div>
      <div className='flex items-center justify-between gap-half'>
        <Button
          variant='ghost'
          onClick={() => changeValue(-1)}
          disabled={values[unit] <= config.min}
          aria-label='Decrease target'
        >
          <MinusIcon />
        </Button>
        <span className='text-xl tabular-nums'>
          {config.format(values[unit])}
        </span>
        <Button
          variant='ghost'
          onClick={() => changeValue(1)}
          disabled={values[unit] >= config.max}
          aria-label='Increase target'
        >
          <PlusIcon />
        </Button>
      </div>
      <div className='flex flex-col gap-1'>
        <div
          role='progressbar'
          aria-label='Queue fill level'
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress * 100)}
          className='h-1.5 overflow-hidden rounded-full bg-button'
        >
          <div
            className='h-full bg-foreground-100 transition-[width]'
            style={{ width: `${progress * 100}%` }}
          />
        </div>
        <span className='text-sm text-foreground-200'>
          {config.current(totals)} of {config.format(values[unit])}
        </span>
      </div>
      <div className='flex gap-half'>
        <Button
          variant='secondary'
          onClick={() => fillMutation.mutate({ target, reroll: false })}
          disabled={
            fillMutation.isPending || isFillTargetReached(totals, target)
          }
          className='flex-1'
        >
          Fill up to {config.format(values[unit])}
        </Button>
        <Button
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
