import { Button as ButtonPrimitive } from '@base-ui/react/button';
import { cva, VariantProps } from 'class-variance-authority';

// Links keep their own semantics; style them with buttonVariants instead of
// rendering them through Button.
const buttonVariants = cva(
  [
    'transition duration-75 rounded-md px-2 py-2',
    'disabled:pointer-events-none disabled:opacity-40',
  ],
  {
    variants: {
      variant: {
        default: 'bg-button hover:bg-hover-100',
        secondary: 'bg-white text-black hover:bg-hover-200 bg-button-secondary',
        ghost: 'bg-button-ghost hover:bg-hover-100',
        dashed: 'border-dashed border-2 border-border hover:border-hover-100',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

interface Props
  extends ButtonPrimitive.Props, VariantProps<typeof buttonVariants> {
  className?: string;
}

const Button = ({ className, variant, ...props }: Props) => {
  return (
    <ButtonPrimitive
      className={buttonVariants({ variant, className })}
      {...props}
    />
  );
};

export { buttonVariants };
export default Button;
