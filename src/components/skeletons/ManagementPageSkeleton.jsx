import React from 'react';
import { Skeleton } from './Skeleton';

const TableRowSkeleton = () => (
    <tr>
        <td className="px-6 py-5">
            <div className="flex items-center gap-3">
                <Skeleton className="w-10 h-10 rounded-xl shrink-0" />
                <div className="space-y-2 flex-1">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-24" />
                </div>
            </div>
        </td>
        <td className="px-6 py-5 text-right">
            <Skeleton className="h-5 w-20 ml-auto" />
        </td>
        <td className="px-6 py-5 text-right">
            <div className="flex justify-end gap-2">
                <Skeleton className="w-8 h-8 rounded-lg" />
                <Skeleton className="w-8 h-8 rounded-lg" />
            </div>
        </td>
    </tr>
);

const MobileCardSkeleton = () => (
    <div className="card p-5 space-y-3">
        <div className="flex items-center gap-3">
            <Skeleton className="w-10 h-10 rounded-xl shrink-0" />
            <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-24" />
            </div>
        </div>
        <Skeleton className="h-4 w-20" />
        <div className="flex gap-2 pt-2">
            <Skeleton className="h-8 flex-1 rounded-lg" />
            <Skeleton className="h-8 flex-1 rounded-lg" />
        </div>
    </div>
);

const ManagementPageSkeleton = ({ columns = 3 }) => (
    <div>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
            <div className="space-y-2">
                <Skeleton className="h-8 w-56" />
                <Skeleton className="h-4 w-72" />
            </div>
            <Skeleton className="h-10 w-full sm:w-44 rounded-lg" />
        </div>

        <div className="hidden md:block card p-0 overflow-hidden shadow-lg border-slate-100 mb-8">
            <div className="table-container">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-slate-50/50 border-b border-slate-100/80">
                            {Array.from({ length: columns }).map((_, i) => (
                                <th key={i} className="px-6 py-4">
                                    <Skeleton className="h-3 w-20" />
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                        {Array.from({ length: 5 }).map((_, i) => (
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

export default ManagementPageSkeleton;
