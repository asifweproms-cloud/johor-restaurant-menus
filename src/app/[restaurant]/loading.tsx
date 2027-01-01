import { Skeleton } from '@/components/ui/skeleton';
export default function Loading(){
 return <main className="min-h-dvh bg-zinc-950 p-5">
  <Skeleton className="h-[70dvh] rounded-[2rem]"/>
  <div className="mx-auto mt-8 grid max-w-6xl grid-cols-2 gap-4 lg:grid-cols-4">
   {[1,2,3,4,5,6,7,8].map(i=><Skeleton key={i} className="aspect-[4/3] rounded-3xl"/>)}
  </div></main>;
}
