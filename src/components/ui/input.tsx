import { ReactNode } from 'react';
import { Input as InputPrimitive } from '@base-ui/react/input';

interface Props extends InputPrimitive.Props {
  icon?: ReactNode;
}

// 16px text on touch devices keeps iOS from zooming into the field.
const Input = ({ icon, ...props }: Props) => (
  <label className='flex h-11 shrink-0 items-center gap-2.5 rounded-xl border border-chip bg-field px-3.5 text-muted focus-within:border-faint'>
    {icon}
    <InputPrimitive
      className='min-w-0 flex-1 bg-transparent text-[15px] text-foreground outline-none placeholder:text-muted any-pointer-coarse:text-base'
      {...props}
    />
  </label>
);

export default Input;
