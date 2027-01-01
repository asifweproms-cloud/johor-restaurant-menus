"use client";
import * as SelectPrimitive from '@radix-ui/react-select';
import { Check, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';
export const Select=SelectPrimitive.Root;
export const SelectValue=SelectPrimitive.Value;
export function SelectTrigger({className,children,...props}:React.ComponentProps<typeof SelectPrimitive.Trigger>){
 return <SelectPrimitive.Trigger className={cn('flex h-11 w-full items-center justify-between rounded-xl border border-white/15 bg-zinc-900 px-3.5 text-sm text-white outline-none focus:border-amber-400/70 [&>span]:truncate',className)} {...props}>
  {children}<SelectPrimitive.Icon asChild><ChevronDown className="h-4 w-4 opacity-60"/></SelectPrimitive.Icon></SelectPrimitive.Trigger>;
}
export function SelectContent({className,children,...props}:React.ComponentProps<typeof SelectPrimitive.Content>){
 return <SelectPrimitive.Portal><SelectPrimitive.Content position="popper" sideOffset={6}
  className={cn('z-[70] max-h-72 min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-2xl border border-white/10 bg-zinc-950 p-1.5 shadow-2xl',className)} {...props}>
  <SelectPrimitive.Viewport>{children}</SelectPrimitive.Viewport></SelectPrimitive.Content></SelectPrimitive.Portal>;
}
export function SelectItem({className,children,...props}:React.ComponentProps<typeof SelectPrimitive.Item>){
 return <SelectPrimitive.Item className={cn('relative flex cursor-pointer select-none items-center rounded-xl py-2 pl-8 pr-3 text-sm text-zinc-200 outline-none data-[highlighted]:bg-white/10 data-[state=checked]:text-amber-300',className)} {...props}>
  <span className="absolute left-2.5"><SelectPrimitive.ItemIndicator><Check className="h-4 w-4"/></SelectPrimitive.ItemIndicator></span>
  <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText></SelectPrimitive.Item>;
}
