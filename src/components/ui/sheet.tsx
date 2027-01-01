"use client";
import * as SheetPrimitive from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';
export const Sheet=SheetPrimitive.Root;
export const SheetTrigger=SheetPrimitive.Trigger;
export const SheetClose=SheetPrimitive.Close;
const sideCls={bottom:'inset-x-0 bottom-0 rounded-t-[2rem] max-h-[92dvh]',left:'inset-y-0 left-0 h-full w-80 max-w-[85vw]',right:'inset-y-0 right-0 h-full w-80 max-w-[85vw]'};
export function SheetContent({side='bottom',className,children,...props}:React.ComponentProps<typeof SheetPrimitive.Content>&{side?:keyof typeof sideCls}){
 return <SheetPrimitive.Portal>
  <SheetPrimitive.Overlay className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm"/>
  <SheetPrimitive.Content className={cn('fixed z-50 overflow-y-auto border-white/10 bg-zinc-950 p-6 shadow-2xl outline-none',sideCls[side],className)} {...props}>
   {children}
   <SheetPrimitive.Close className="absolute right-4 top-4 rounded-full bg-white/10 p-1.5 text-zinc-300 hover:bg-white/20"><X className="h-4 w-4"/></SheetPrimitive.Close>
  </SheetPrimitive.Content></SheetPrimitive.Portal>;
}
export function SheetTitle({className,...props}:React.ComponentProps<typeof SheetPrimitive.Title>){
 return <SheetPrimitive.Title className={cn('font-sans font-bold tracking-tight text-2xl font-semibold text-white',className)} {...props}/>;
}
export function SheetDescription({className,...props}:React.ComponentProps<typeof SheetPrimitive.Description>){
 return <SheetPrimitive.Description className={cn('text-sm text-zinc-400',className)} {...props}/>;
}
