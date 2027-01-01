import { cn } from '@/lib/utils';
export function Textarea({className,...props}:React.TextareaHTMLAttributes<HTMLTextAreaElement>){
 return <textarea className={cn('w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-zinc-500 outline-none focus:border-amber-400/70 focus:ring-2 focus:ring-amber-400/30',className)} {...props}/>;
}
