import { Toggle } from '@base-ui/react/toggle';
import { ToggleGroup } from '@base-ui/react/toggle-group';

interface Option<Value extends string> {
  value: Value;
  label: string;
}

interface Props<Value extends string> {
  options: readonly Option<Value>[];
  value: Value;
  onValueChange: (value: Value) => void;
  disabled?: boolean;
  'aria-label': string;
}

// Exactly one option stays selected; pressing the active one keeps it.
const SegmentedControl = <Value extends string>({
  options,
  value,
  onValueChange,
  disabled,
  'aria-label': ariaLabel,
}: Props<Value>) => (
  <ToggleGroup
    disabled={disabled}
    value={[value]}
    onValueChange={(values) => {
      const next = options.find((option) => option.value === values[0]);

      if (next) {
        onValueChange(next.value);
      }
    }}
    aria-label={ariaLabel}
    className='flex gap-half'
  >
    {options.map((option) => (
      <Toggle
        key={option.value}
        value={option.value}
        className='rounded-md bg-button px-3 py-1 text-sm hover:bg-hover-100 data-disabled:opacity-40 data-pressed:bg-button-secondary data-pressed:text-black'
      >
        {option.label}
      </Toggle>
    ))}
  </ToggleGroup>
);

export default SegmentedControl;
