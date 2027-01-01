import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';
const badgeVariants=cva('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold transition-colors',{
 variants:{variant:{default:'bg-amber-500 text-black',secondary:'bg-white/10 text-zinc-200',outline:'border border-white/25 text-zinc-200',success:'bg-emerald-500/15 text-emerald-300',destructive:'bg-red-500/15 text-red-300'}},
 defaultVariants:{variant:'default'}});
export function Badge({className,variant,...props}:React.HTMLAttributes<HTMLSpanElement>&VariantProps<typeof badgeVariants>){
 return <span className={cn(badgeVariants({variant}),className)} {...props}/>;
}
