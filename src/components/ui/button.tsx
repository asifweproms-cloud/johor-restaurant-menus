import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';
const variants = cva('inline-flex items-center justify-center gap-2 rounded-full text-sm font-semibold transition disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400', {
 variants:{ variant:{ default:'bg-amber-500 text-black hover:bg-amber-400', outline:'border border-white/25 text-white hover:bg-white/10', ghost:'text-zinc-200 hover:bg-white/10', destructive:'bg-red-600 text-white hover:bg-red-500' },
 size:{ default:'h-10 px-5', sm:'h-8 px-3 text-xs', lg:'h-12 px-7 text-base', icon:'h-10 w-10' } },
 defaultVariants:{ variant:'default', size:'default' }});
export function Button({className,variant,size,asChild,...props}: React.ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof variants> & {asChild?:boolean}){
 const C = asChild ? Slot : 'button';
 return <C className={cn(variants({variant,size}),className)} {...props} />;
}
