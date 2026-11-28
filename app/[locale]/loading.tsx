import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="space-y-12 pt-4" role="status" aria-label="Loading">
      {/* Header skeleton */}
      <div className="space-y-5">
        <Skeleton className="h-3 w-28" />
        <Skeleton className="h-14 w-3/4 max-w-[460px] rounded-2xl" />
        <Skeleton className="h-4 w-full max-w-[420px]" />
        <Skeleton className="h-4 w-2/3 max-w-[320px]" />
      </div>

      {/* Stat row skeleton */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="grid gap-3 rounded-[20px] border border-border p-[22px]">
            <Skeleton className="h-10 w-24 rounded-xl" />
            <Skeleton className="h-3 w-32" />
          </div>
        ))}
      </div>

      {/* Section skeleton */}
      <div className="grid grid-cols-1 gap-x-10 gap-y-5 border-t border-border py-11 md:grid-cols-[150px_1fr]">
        <Skeleton className="h-3 w-24" />
        <div className="space-y-4">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex items-center gap-4 border-b border-border pb-4">
              <Skeleton className="size-14 shrink-0 rounded-xl" />
              <div className="flex-1 space-y-2.5">
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-3 w-72 max-w-full" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
