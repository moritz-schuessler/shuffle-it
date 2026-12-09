import { Toggle } from '@base-ui/react/toggle';
import { ToggleGroup } from '@base-ui/react/toggle-group';
import { cva } from 'class-variance-authority';

interface Option<Value extends string> {
  value: Value;
  label: string;
}

interface Props<Value extends string> {
  options: readonly Option<Value>[];
  value: Value;
  onValueChange: (value: Value) => void;
  // Segments fill a track; chips are separate pills, e.g. for filters.
  variant?: 'segments' | 'chips';
  disabled?: boolean;
  'aria-label': string;
}

const groupVariants = cva('flex', {
  variants: {
    variant: {
      segments: 'gap-1 rounded-[10px] bg-background p-1',
      chips: 'flex-wrap gap-1.5',
    },
  },
});

const toggleVariants = cva(
  'text-sm outline-none select-none focus-visible:ring-2 focus-visible:ring-faint data-disabled:opacity-40',
  {
    variants: {
      variant: {
        segments:
          'h-9 flex-1 rounded-lg px-3.5 font-medium text-muted hover:text-foreground data-pressed:bg-foreground data-pressed:font-semibold data-pressed:text-background',
        chips:
          'h-8 rounded-full border border-border-strong px-3 font-medium text-subtle hover:border-faint data-pressed:border-foreground data-pressed:bg-foreground data-pressed:text-background',
      },
    },
  },
);

// Exactly one option stays selected; pressing the active one keeps it.
const SegmentedControl = <Value extends string>({
  options,
  value,
  onValueChange,
  variant = 'segments',
  disabled,
  'aria-label': ariaLabel,
}: Props<Value>) => (
  <ToggleGroup
    value={[value]}
    onValueChange={(values) => {
      const next = options.find((option) => option.value === values[0]);

      if (next) {
        onValueChange(next.value);
      }
    }}
    disabled={disabled}
    aria-label={ariaLabel}
    className={groupVariants({ variant })}
  >
    {options.map((option) => (
      <Toggle
        key={option.value}
        value={option.value}
        className={toggleVariants({ variant })}
      >
        {option.label}
      </Toggle>
    ))}
  </ToggleGroup>
);

export default SegmentedControl;
