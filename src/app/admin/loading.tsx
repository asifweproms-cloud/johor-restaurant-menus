import { Skeleton } from '@/components/ui/skeleton';
export default function Loading(){
 return <div className="space-y-6"><Skeleton className="h-10 w-56"/>
  <div className="grid gap-4 sm:grid-cols-3">{[1,2,3].map(i=><Skeleton key={i} className="h-32 rounded-3xl"/>)}</div>
  <Skeleton className="h-72 rounded-3xl"/></div>;
}
