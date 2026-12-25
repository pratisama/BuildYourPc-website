export default function Loading() {
  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 space-y-6 animate-pulse">
      <div className="space-y-3">
        <div className="h-7 w-56 rounded-[6px] bg-surface-2" />
        <div className="h-4 w-96 max-w-full rounded-[6px] bg-surface-1" />
      </div>
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="h-56 rounded-[12px] border border-border-subtle bg-surface-1 p-5 space-y-3"
          >
            <div className="h-5 w-2/3 rounded-[4px] bg-surface-2" />
            <div className="h-4 w-1/2 rounded-[4px] bg-surface-2/60" />
            <div className="pt-4 space-y-2">
              <div className="h-3 w-full rounded-[4px] bg-surface-2/40" />
              <div className="h-3 w-5/6 rounded-[4px] bg-surface-2/40" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
