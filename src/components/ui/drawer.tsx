import { ReactNode } from 'react';
import { Drawer as DrawerPrimitive } from '@base-ui/react/drawer';
import { Cross1Icon } from '@radix-ui/react-icons';

import classNames from 'classnames';

import { buttonVariants } from '@/components/ui/button';

// The provider keeps focused inputs (e.g. search) above the software keyboard.
interface DrawerProps extends Omit<DrawerPrimitive.Root.Props, 'children'> {
  children: ReactNode;
}

const Drawer = ({ children, ...props }: DrawerProps) => (
  <DrawerPrimitive.Root {...props}>
    <DrawerPrimitive.VirtualKeyboardProvider>
      {children}
    </DrawerPrimitive.VirtualKeyboardProvider>
  </DrawerPrimitive.Root>
);

const DrawerTrigger = DrawerPrimitive.Trigger;

interface DrawerSheetProps {
  title: string;
  // Tall sheets keep a fixed height for scrolling lists; others fit their
  // content.
  size?: 'tall' | 'fit';
  children: ReactNode;
}

const DrawerSheet = ({ title, size = 'fit', children }: DrawerSheetProps) => (
  <DrawerPrimitive.Portal>
    <DrawerPrimitive.Backdrop className='fixed inset-0 bg-black opacity-[calc(0.6*(1-var(--drawer-swipe-progress)))] transition-opacity duration-[450ms] ease-[cubic-bezier(0.32,0.72,0,1)] data-ending-style:opacity-0 data-starting-style:opacity-0 data-swiping:duration-0' />
    <DrawerPrimitive.Viewport className='fixed inset-0 flex items-end justify-center'>
      <DrawerPrimitive.Popup
        className={classNames(
          'flex w-full max-w-lg [transform:translateY(var(--drawer-swipe-movement-y))] flex-col gap-2.5 rounded-t-[22px] border-t border-chip bg-sheet px-4 pt-2 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] outline-hidden transition-transform duration-[450ms] ease-[cubic-bezier(0.32,0.72,0,1)] data-ending-style:[transform:translateY(100%)] data-ending-style:duration-[calc(var(--drawer-swipe-strength)*400ms)] data-starting-style:[transform:translateY(100%)] data-swiping:select-none',
          size === 'tall' ? 'h-[86dvh]' : 'max-h-[90dvh]',
        )}
      >
        <div
          aria-hidden
          className='mx-auto h-1 w-10 shrink-0 rounded-full bg-[#3a3a3a]'
        />
        <div className='flex shrink-0 items-center justify-between'>
          <DrawerPrimitive.Title className='text-xl font-semibold'>
            {title}
          </DrawerPrimitive.Title>
          <DrawerPrimitive.Close
            className={buttonVariants({ variant: 'ghost', size: 'icon' })}
            aria-label={`Close ${title.toLowerCase()}`}
          >
            <Cross1Icon />
          </DrawerPrimitive.Close>
        </div>
        <DrawerPrimitive.Content className='flex min-h-0 flex-1 flex-col gap-2.5'>
          {children}
        </DrawerPrimitive.Content>
      </DrawerPrimitive.Popup>
    </DrawerPrimitive.Viewport>
  </DrawerPrimitive.Portal>
);

const DrawerClose = DrawerPrimitive.Close;

export { Drawer, DrawerClose, DrawerSheet, DrawerTrigger };
