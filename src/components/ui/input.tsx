import { Input as InputPrimitive } from '@base-ui/react/input';
import classNames from 'classnames';

interface Props extends InputPrimitive.Props {
  className?: string;
}

// 16px text on touch devices keeps iOS from zooming into the field.
const Input = ({ className, ...props }: Props) => (
  <InputPrimitive
    className={classNames(
      'h-10 w-full rounded-md bg-elevated px-3 text-sm outline-hidden placeholder:text-muted focus-visible:ring-2 focus-visible:ring-faint any-pointer-coarse:text-base',
      className,
    )}
    {...props}
  />
);

export default Input;
