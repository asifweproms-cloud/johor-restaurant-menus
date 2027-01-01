"use client";
import * as TabsPrimitive from '@radix-ui/react-tabs';
import { cn } from '@/lib/utils';
export const Tabs=TabsPrimitive.Root;
export function TabsList({className,...props}:React.ComponentProps<typeof TabsPrimitive.List>){
 return <TabsPrimitive.List className={cn('inline-flex items-center justify-center rounded-full bg-white/10 p-1 text-zinc-300',className)} {...props}/>;
}
export function TabsTrigger({className,...props}:React.ComponentProps<typeof TabsPrimitive.Trigger>){
 return <TabsPrimitive.Trigger className={cn('inline-flex items-center justify-center whitespace-nowrap rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wider transition disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-[var(--accent,#f59e0b)] data-[state=active]:text-white',className)} {...props}/>;
}
export function TabsContent({className,...props}:React.ComponentProps<typeof TabsPrimitive.Content>){
 return <TabsPrimitive.Content className={cn('mt-2 outline-none',className)} {...props}/>;
}
