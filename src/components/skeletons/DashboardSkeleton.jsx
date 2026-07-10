import React from 'react';
import { Skeleton } from './Skeleton';

const StatCardSkeleton = () => (
    <div className="card flex items-center gap-4">
        <Skeleton className="w-10 h-10 lg:w-12 lg:h-12 rounded-xl shrink-0" />
        <div className="flex-1 space-y-2">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-6 w-16" />
        </div>
    </div>
);

const DashboardSkeleton = () => (
    <div>
        <div className="mb-6 lg:mb-10 space-y-3">
            <Skeleton className="h-8 lg:h-10 w-72 max-w-full" />
            <Skeleton className="h-5 w-96 max-w-full" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
                <StatCardSkeleton key={i} />
            ))}
        </div>

        <div className="mt-8 lg:mt-12 grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
            <div className="card p-6 lg:p-10 space-y-4">
                <Skeleton className="h-7 w-40" />
                <Skeleton className="h-4 w-64" />
                <div className="grid grid-cols-2 gap-3 lg:gap-4 pt-2">
                    <Skeleton className="h-24 rounded-xl" />
                    <Skeleton className="h-24 rounded-xl" />
                </div>
            </div>
            <div className="card p-6 lg:p-10 flex flex-col items-center justify-center space-y-4">
                <Skeleton className="w-16 h-16 rounded-full" />
                <Skeleton className="h-6 w-48" />
                <Skeleton className="h-4 w-64" />
            </div>
        </div>
    </div>
);

export default DashboardSkeleton;
