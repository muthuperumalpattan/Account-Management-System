import React from 'react';

export const Skeleton = ({ className = '' }) => (
    <div className={`animate-shimmer rounded bg-gradient-to-r from-slate-200 via-slate-50 to-slate-200 bg-[length:200%_100%] ${className}`} />
);

export const SkeletonText = ({ lines = 1, className = '' }) => (
    <div className={`space-y-2 ${className}`}>
        {Array.from({ length: lines }).map((_, i) => (
            <Skeleton key={i} className={`h-4 ${i === lines - 1 && lines > 1 ? 'w-3/4' : 'w-full'}`} />
        ))}
    </div>
);

export default Skeleton;
