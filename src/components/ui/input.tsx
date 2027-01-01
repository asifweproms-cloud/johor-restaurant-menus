import { cn } from '@/lib/utils';
export function Input({className,...props}: React.InputHTMLAttributes<HTMLInputElement>){
 return <input className={cn('h-11 w-full rounded-xl border border-white/15 bg-white/5 px-4 text-sm text-white placeholder:text-zinc-500 outline-none focus:border-amber-400/70 focus:ring-2 focus:ring-amber-400/30',className)} {...props} />;
}
export function Label({className,...props}: React.LabelHTMLAttributes<HTMLLabelElement>){
 return <label className={cn('text-xs font-semibold uppercase tracking-wider text-zinc-400',className)} {...props} />;
}
