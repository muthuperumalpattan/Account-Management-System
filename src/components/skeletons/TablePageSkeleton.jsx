import React from 'react';
import { Skeleton } from './Skeleton';

const TableRowSkeleton = () => (
    <tr>
        <td className="px-6 py-5">
            <div className="space-y-2">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-4 w-36" />
                <Skeleton className="h-3 w-28" />
            </div>
        </td>
        <td className="px-6 py-5 text-right">
            <Skeleton className="h-6 w-20 ml-auto" />
        </td>
        <td className="px-6 py-5 text-right">
            <Skeleton className="w-8 h-8 rounded-lg ml-auto" />
        </td>
    </tr>
);

const MobileCardSkeleton = () => (
    <div className="card p-5 space-y-3">
        <div className="flex justify-between items-start">
            <div className="space-y-2 flex-1">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-4 w-32" />
            </div>
            <Skeleton className="h-6 w-16" />
        </div>
        <Skeleton className="h-3 w-full" />
        <div className="flex justify-between items-center border-t border-slate-50 pt-3">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-4 w-12" />
        </div>
    </div>
);

const TablePageSkeleton = () => (
    <div>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
            <div className="space-y-2">
                <Skeleton className="h-8 w-44" />
                <Skeleton className="h-4 w-64" />
            </div>
            <Skeleton className="h-10 w-full sm:w-40 rounded-lg" />
        </div>

        <div className="hidden md:block card p-0 overflow-hidden shadow-lg border-slate-100 mb-8">
            <div className="table-container">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-slate-50/50 border-b border-slate-100/80">
                            <th className="px-6 py-4"><Skeleton className="h-3 w-24" /></th>
                            <th className="px-6 py-4"><Skeleton className="h-3 w-16 ml-auto" /></th>
                            <th className="px-6 py-4"><Skeleton className="h-3 w-14 ml-auto" /></th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                        {Array.from({ length: 6 }).map((_, i) => (
                            <TableRowSkeleton key={i} />
                        ))}
                    </tbody>
                </table>
            </div>
        </div>

        <div className="md:hidden space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
                <MobileCardSkeleton key={i} />
            ))}
        </div>
    </div>
);

export default TablePageSkeleton;
