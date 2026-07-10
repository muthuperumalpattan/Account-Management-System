import React from 'react';
import { Skeleton } from './Skeleton';

const LedgerSkeleton = () => (
    <div>
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6 mb-10">
            <div className="flex items-center gap-4">
                <Skeleton className="w-14 h-14 lg:w-20 lg:h-20 rounded-2xl shrink-0" />
                <div className="space-y-2">
                    <Skeleton className="h-3 w-24" />
                    <Skeleton className="h-8 lg:h-12 w-48" />
                    <Skeleton className="h-4 w-32" />
                </div>
            </div>
            <Skeleton className="w-full lg:w-56 h-24 rounded-2xl" />
        </div>

        <div className="card p-0 overflow-hidden shadow-lg border-slate-100">
            <div className="table-container">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-slate-50/50 border-b border-slate-100/80">
                            {Array.from({ length: 4 }).map((_, i) => (
                                <th key={i} className="px-6 py-4">
                                    <Skeleton className="h-3 w-16" />
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                        {Array.from({ length: 6 }).map((_, i) => (
                            <tr key={i}>
                                <td className="px-6 py-5"><Skeleton className="h-4 w-40" /></td>
                                <td className="px-6 py-5 text-right"><Skeleton className="h-4 w-16 ml-auto" /></td>
                                <td className="px-6 py-5 text-right"><Skeleton className="h-4 w-16 ml-auto" /></td>
                                <td className="px-6 py-5 text-right"><Skeleton className="h-4 w-20 ml-auto" /></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    </div>
);

export default LedgerSkeleton;
