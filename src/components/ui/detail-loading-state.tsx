'use client';

export function DetailLoadingState({ label }: { label: string }) {
    return (
        <div
            className="min-h-[75dvh] container mx-auto px-4 pt-32 pb-24 max-w-5xl"
            role="status"
            aria-busy="true"
            aria-label={label}
        >
            <span className="sr-only">{label}</span>

            {/* Back link skeleton */}
            <div className="h-5 w-32 rounded-full bg-black/10 dark:bg-white/10 animate-pulse mb-8" aria-hidden="true" />

            {/* Detail shell skeleton (matched proportions to prevent layout shift) */}
            <div className="rounded-[2.5rem] border border-black/10 dark:border-white/10 bg-white/75 dark:bg-[#0c0919]/80 p-6 md:p-10 space-y-8 shadow-xl">
                <div className="grid grid-cols-1 md:grid-cols-[220px_1fr] gap-8 items-start">
                    <div className="w-40 h-40 md:w-52 md:h-52 rounded-3xl bg-black/10 dark:bg-white/10 animate-pulse mx-auto md:mx-0" aria-hidden="true" />
                    <div className="space-y-4">
                        <div className="h-4 w-28 rounded-full bg-primary/20 animate-pulse" aria-hidden="true" />
                        <div className="h-9 w-3/4 rounded-2xl bg-black/10 dark:bg-white/10 animate-pulse" aria-hidden="true" />
                        <div className="h-4 w-full rounded-full bg-black/10 dark:bg-white/10 animate-pulse" aria-hidden="true" />
                        <div className="h-4 w-5/6 rounded-full bg-black/10 dark:bg-white/10 animate-pulse" aria-hidden="true" />
                        <div className="flex flex-wrap gap-2 pt-2">
                            <div className="h-8 w-24 rounded-full bg-black/10 dark:bg-white/10 animate-pulse" aria-hidden="true" />
                            <div className="h-8 w-28 rounded-full bg-black/10 dark:bg-white/10 animate-pulse" aria-hidden="true" />
                        </div>
                    </div>
                </div>

                <div className="border-t border-black/10 dark:border-white/10 pt-6 space-y-3">
                    <div className="h-4 w-40 rounded-full bg-black/10 dark:bg-white/10 animate-pulse" aria-hidden="true" />
                    <div className="h-24 w-full rounded-2xl bg-black/5 dark:bg-white/5 animate-pulse" aria-hidden="true" />
                </div>
            </div>
        </div>
    );
}
