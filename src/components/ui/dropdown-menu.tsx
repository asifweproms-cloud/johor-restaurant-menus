"use client";
import * as DropdownPrimitive from '@radix-ui/react-dropdown-menu';
import { cn } from '@/lib/utils';
export const DropdownMenu=DropdownPrimitive.Root;
export const DropdownMenuTrigger=DropdownPrimitive.Trigger;
export function DropdownMenuContent({className,...props}:React.ComponentProps<typeof DropdownPrimitive.Content>){
 return <DropdownPrimitive.Portal><DropdownPrimitive.Content sideOffset={6}
  className={cn('z-[70] min-w-44 overflow-hidden rounded-2xl border border-white/10 bg-zinc-950 p-1.5 shadow-2xl',className)} {...props}/></DropdownPrimitive.Portal>;
}
export function DropdownMenuItem({className,...props}:React.ComponentProps<typeof DropdownPrimitive.Item>){
 return <DropdownPrimitive.Item className={cn('flex cursor-pointer select-none items-center gap-2 rounded-xl px-3 py-2 text-sm text-zinc-200 outline-none data-[highlighted]:bg-white/10',className)} {...props}/>;
}
export function DropdownMenuLabel({className,...props}:React.HTMLAttributes<HTMLDivElement>){
 return <div className={cn('px-3 py-2 text-xs font-bold uppercase tracking-wider text-zinc-500',className)} {...props}/>;
}
export function DropdownMenuSeparator({className,...props}:React.ComponentProps<typeof DropdownPrimitive.Separator>){
 return <DropdownPrimitive.Separator className={cn('my-1 h-px bg-white/10',className)} {...props}/>;
}
