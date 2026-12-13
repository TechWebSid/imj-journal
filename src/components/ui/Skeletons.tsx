export function PaperCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="rounded-sm border border-rule bg-surface p-6"
    >
      <div className="flex items-center gap-3">
        <div className="h-4 w-24 animate-pulse rounded-sm bg-stone" />
        <div className="h-4 w-32 animate-pulse rounded-sm bg-stone" />
      </div>
      <div className="mt-4 h-6 w-4/5 animate-pulse rounded-sm bg-stone" />
      <div className="mt-2 h-6 w-2/3 animate-pulse rounded-sm bg-stone" />
      <div className="mt-4 h-4 w-1/2 animate-pulse rounded-sm bg-stone" />
      <div className="mt-5 flex gap-2">
        <div className="h-5 w-20 animate-pulse rounded-sm bg-stone" />
        <div className="h-5 w-24 animate-pulse rounded-sm bg-stone" />
      </div>
    </div>
  );
}

export function PaperListSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div
      role="status"
      aria-label="Loading papers"
      className="grid gap-5 md:grid-cols-2"
    >
      {Array.from({ length: count }).map((_, idx) => (
        <PaperCardSkeleton key={idx} />
      ))}
    </div>
  );
}

export function PageHeaderSkeleton() {
  return (
    <div aria-hidden="true" className="border-b border-rule bg-surface py-12">
      <div className="editorial-container">
        <div className="h-3.5 w-32 animate-pulse rounded-sm bg-stone" />
        <div className="mt-4 h-10 w-2/3 max-w-lg animate-pulse rounded-sm bg-stone" />
        <div className="mt-3 h-5 w-full max-w-2xl animate-pulse rounded-sm bg-stone" />
      </div>
    </div>
  );
}
