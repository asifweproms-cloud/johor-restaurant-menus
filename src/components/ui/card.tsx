import { cn } from '@/lib/utils';
export function Card({className,...props}:React.HTMLAttributes<HTMLDivElement>){
 return <div className={cn('rounded-3xl border border-white/10 bg-zinc-900 text-zinc-100 shadow-sm',className)} {...props}/>;
}
export function CardHeader({className,...props}:React.HTMLAttributes<HTMLDivElement>){return <div className={cn('flex flex-col space-y-1.5 p-6',className)} {...props}/>;}
export function CardTitle({className,...props}:React.HTMLAttributes<HTMLHeadingElement>){return <h3 className={cn('font-sans font-bold tracking-tight text-xl font-semibold leading-none text-white',className)} {...props}/>;}
export function CardDescription({className,...props}:React.HTMLAttributes<HTMLParagraphElement>){return <p className={cn('text-sm text-zinc-400',className)} {...props}/>;}
export function CardContent({className,...props}:React.HTMLAttributes<HTMLDivElement>){return <div className={cn('p-6 pt-0',className)} {...props}/>}
