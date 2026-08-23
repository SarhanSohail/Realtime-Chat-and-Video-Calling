export default function CardSkeleton({ count = 6 }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="surface-card p-4 space-y-3.5">
          <div className="flex items-center gap-3">
            <div className="skeleton-shimmer size-12 rounded-full shrink-0" />
            <div className="skeleton-shimmer h-4 w-32 rounded-md" />
          </div>
          <div className="flex gap-1.5">
            <div className="skeleton-shimmer h-6 w-24 rounded-full" />
            <div className="skeleton-shimmer h-6 w-24 rounded-full" />
          </div>
          <div className="skeleton-shimmer h-9 w-full rounded-xl" />
        </div>
      ))}
    </div>
  );
}
