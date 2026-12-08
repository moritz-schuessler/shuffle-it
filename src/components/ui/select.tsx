import { Select as SelectPrimitive } from '@base-ui/react/select';
import classNames from 'classnames';
import {
  CheckIcon,
  ChevronDownIcon,
  ChevronUpIcon,
} from '@radix-ui/react-icons';

interface SelectItem {
  value: string;
  label: string;
}

interface Props extends Omit<
  SelectPrimitive.Root.Props<string>,
  'items' | 'children'
> {
  items: SelectItem[];
  placeholder?: string;
  className?: string;
}

const Select = ({ items, placeholder, className, ...props }: Props) => (
  <SelectPrimitive.Root items={items} {...props}>
    <SelectPrimitive.Trigger
      className={classNames(
        'flex items-center justify-between gap-2 rounded-md bg-button px-3 py-2 text-white outline-hidden hover:bg-hover-100 data-disabled:opacity-50',
        className,
      )}
    >
      <SelectPrimitive.Value
        className='line-clamp-1 data-placeholder:text-foreground-200'
        placeholder={placeholder}
      />
      <SelectPrimitive.Icon>
        <ChevronDownIcon />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
    <SelectPrimitive.Portal>
      <SelectPrimitive.Positioner
        className='z-50 outline-hidden'
        side='top'
        sideOffset={4}
        alignItemWithTrigger={false}
      >
        <SelectPrimitive.Popup className='min-w-(--anchor-width) overflow-hidden rounded-md border border-border bg-black shadow-md'>
          <SelectPrimitive.ScrollUpArrow className='flex w-full justify-center'>
            <ChevronUpIcon />
          </SelectPrimitive.ScrollUpArrow>
          <SelectPrimitive.List className='max-h-(--available-height) overflow-y-auto p-1'>
            {items.map((item) => (
              <SelectPrimitive.Item
                key={item.value}
                value={item.value}
                className='relative flex w-full cursor-default items-center rounded-md py-1.5 pr-2 pl-8 text-sm outline-hidden select-none data-highlighted:bg-hover-100'
              >
                <SelectPrimitive.ItemIndicator className='absolute left-0 inline-flex w-[25px] items-center justify-center'>
                  <CheckIcon />
                </SelectPrimitive.ItemIndicator>
                <SelectPrimitive.ItemText>
                  {item.label}
                </SelectPrimitive.ItemText>
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.List>
          <SelectPrimitive.ScrollDownArrow className='flex w-full justify-center'>
            <ChevronDownIcon />
          </SelectPrimitive.ScrollDownArrow>
        </SelectPrimitive.Popup>
      </SelectPrimitive.Positioner>
    </SelectPrimitive.Portal>
  </SelectPrimitive.Root>
);

export default Select;
