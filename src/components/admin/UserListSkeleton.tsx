export default function UserListSkeleton() {
  return (
    <div className="space-y-4">
      {[...Array(8)].map((_, i) => (
        <div
          key={i}
          className="flex items-center justify-between p-4 bg-white rounded-lg border border-slate-200 animate-pulse"
        >
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-slate-200" />
            <div className="space-y-2">
              <div className="h-4 w-36 bg-slate-200 rounded" />
              <div className="h-3 w-48 bg-slate-200 rounded" />
            </div>
          </div>
          <div className="h-8 w-20 bg-slate-200 rounded" />
        </div>
      ))}
    </div>
  );
}