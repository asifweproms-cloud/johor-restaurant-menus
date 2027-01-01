"use client";
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';
export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;
export function DialogContent({className,children,...props}: React.ComponentProps<typeof DialogPrimitive.Content>){
 return <DialogPrimitive.Portal>
  <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm data-[state=open]:animate-in" />
  <DialogPrimitive.Content className={cn('fixed left-1/2 top-1/2 z-50 max-h-[92dvh] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-3xl border border-white/10 bg-zinc-950 p-6 shadow-2xl outline-none',className)} {...props}>
   {children}
   <DialogPrimitive.Close className="absolute right-4 top-4 rounded-full bg-white/10 p-1.5 text-zinc-300 hover:bg-white/20"><X className="h-4 w-4"/></DialogPrimitive.Close>
  </DialogPrimitive.Content></DialogPrimitive.Portal>;
}
export function DialogTitle({className,...props}: React.ComponentProps<typeof DialogPrimitive.Title>){
 return <DialogPrimitive.Title className={cn('font-sans font-bold tracking-tight text-2xl font-semibold text-white',className)} {...props} />;
}
export function DialogDescription({className,...props}: React.ComponentProps<typeof DialogPrimitive.Description>){
 return <DialogPrimitive.Description className={cn('text-sm text-zinc-400',className)} {...props} />;
}
