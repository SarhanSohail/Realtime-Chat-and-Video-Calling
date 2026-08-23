export default function RowSkeleton({ count = 3 }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="surface-card p-4 flex items-center gap-3">
          <div className="skeleton-shimmer size-12 rounded-full shrink-0" />
          <div className="flex-1 space-y-2">
            <div className="skeleton-shimmer h-4 w-40 rounded-md" />
            <div className="skeleton-shimmer h-3 w-24 rounded-md" />
          </div>
        </div>
      ))}
    </div>
  );
}
