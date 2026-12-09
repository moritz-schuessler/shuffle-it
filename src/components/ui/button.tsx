import { Button as ButtonPrimitive } from '@base-ui/react/button';
import { cva, VariantProps } from 'class-variance-authority';

// Links keep their own semantics; style them with buttonVariants instead of
// rendering them through Button.
const buttonVariants = cva(
  [
    'inline-flex shrink-0 items-center justify-center gap-2 font-medium whitespace-nowrap select-none',
    'transition-colors duration-100 outline-none focus-visible:ring-2 focus-visible:ring-faint',
    'disabled:pointer-events-none disabled:opacity-40',
  ],
  {
    variants: {
      variant: {
        primary:
          'bg-foreground font-semibold text-background hover:bg-white/90',
        secondary:
          'bg-elevated font-semibold text-foreground hover:bg-[#3a3a3a]',
        outline:
          'border border-border-strong bg-transparent text-foreground hover:bg-white/5',
        ghost:
          'bg-transparent text-muted hover:bg-white/5 hover:text-foreground',
        dashed:
          'border border-dashed border-[#3a3a3a] bg-transparent text-subtle hover:border-faint hover:text-foreground',
      },
      size: {
        sm: 'h-9 px-3 text-sm',
        md: 'h-11 px-4 text-sm',
        lg: 'h-[50px] px-5 text-base',
        icon: 'size-11',
        'icon-sm': 'size-9',
        'icon-lg': 'size-[50px]',
      },
      shape: {
        rounded: 'rounded-xl',
        pill: 'rounded-full',
      },
    },
    defaultVariants: {
      variant: 'secondary',
      size: 'md',
      shape: 'rounded',
    },
  },
);

interface Props
  extends ButtonPrimitive.Props, VariantProps<typeof buttonVariants> {
  className?: string;
}

const Button = ({ className, variant, size, shape, ...props }: Props) => {
  return (
    <ButtonPrimitive
      className={buttonVariants({ variant, size, shape, className })}
      {...props}
    />
  );
};

export { buttonVariants };
export default Button;
