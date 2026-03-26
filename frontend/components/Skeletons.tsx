export function SkeletonCard() {
    return (
        <div className="card-blur rounded-[24px] p-6 shadow-sm animate-pulse space-y-4">
            <div className="h-12 w-12 bg-slate-200 dark:bg-slate-700 rounded-lg" />
            <div className="h-8 bg-slate-200 dark:bg-slate-700 rounded w-3/4" />
            <div className="space-y-2">
                <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-full" />
                <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-5/6" />
            </div>
        </div>
    );
}

export function SkeletonLine() {
    return <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded animate-pulse w-full" />;
}

export function SkeletonTable() {
    return (
        <div className="space-y-3 animate-pulse">
            {[...Array(5)].map((_, i) => (
                <div key={i} className="h-12 bg-slate-200 dark:bg-slate-700 rounded" />
            ))}
        </div>
    );
}

export function SkeletonChart() {
    return (
        <div className="card-blur rounded-[24px] p-6 shadow-sm animate-pulse">
            <div className="space-y-4">
                <div className="h-8 bg-slate-200 dark:bg-slate-700 rounded w-1/4" />
                <div className="flex gap-2 h-48">
                    {[...Array(10)].map((_, i) => (
                        <div key={i} className="flex-1 bg-slate-200 dark:bg-slate-700 rounded" />
                    ))}
                </div>
            </div>
        </div>
    );
}
