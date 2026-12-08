import { ReactNode } from 'react';
import { Drawer as DrawerPrimitive } from '@base-ui/react/drawer';
import { Cross1Icon } from '@radix-ui/react-icons';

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
  children: ReactNode;
}

const DrawerSheet = ({ title, children }: DrawerSheetProps) => (
  <DrawerPrimitive.Portal>
    <DrawerPrimitive.Backdrop className='fixed inset-0 bg-black opacity-[calc(0.7*(1-var(--drawer-swipe-progress)))] transition-opacity duration-[450ms] ease-[cubic-bezier(0.32,0.72,0,1)] data-ending-style:opacity-0 data-starting-style:opacity-0 data-swiping:duration-0' />
    <DrawerPrimitive.Viewport className='fixed inset-0 flex items-end justify-center'>
      <DrawerPrimitive.Popup className='flex h-[85dvh] w-full [transform:translateY(var(--drawer-swipe-movement-y))] flex-col rounded-t-md border-t border-border bg-background-100 pb-[env(safe-area-inset-bottom,0px)] outline-hidden transition-transform duration-[450ms] ease-[cubic-bezier(0.32,0.72,0,1)] data-ending-style:[transform:translateY(100%)] data-ending-style:duration-[calc(var(--drawer-swipe-strength)*400ms)] data-starting-style:[transform:translateY(100%)] data-swiping:select-none'>
        <div className='mt-half mx-auto h-1 w-12 shrink-0 rounded-full bg-border' />
        <div className='flex items-center justify-between px-default'>
          <DrawerPrimitive.Title className='text-lg'>
            {title}
          </DrawerPrimitive.Title>
          <DrawerPrimitive.Close
            className={buttonVariants({ variant: 'ghost' })}
            aria-label='Close'
          >
            <Cross1Icon />
          </DrawerPrimitive.Close>
        </div>
        <DrawerPrimitive.Content className='flex min-h-0 flex-1 flex-col'>
          {children}
        </DrawerPrimitive.Content>
      </DrawerPrimitive.Popup>
    </DrawerPrimitive.Viewport>
  </DrawerPrimitive.Portal>
);

export { Drawer, DrawerSheet, DrawerTrigger };
