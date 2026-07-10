import React from 'react';
import { formatDisplayDate, getDateSortValue } from './date';

export const createdAtColumn = ({ size = 140, accessor = 'createdAt' } = {}) => ({
    id: 'createdAt',
    header: 'Created At',
    size,
    meta: { headerClassName: 'text-right', className: 'text-right', align: 'right' },
    sortValue: (row) => getDateSortValue(row[accessor]),
    cell: ({ row }) => (
        <span className="text-sm font-medium text-slate-600 tabular-nums whitespace-nowrap">
            {formatDisplayDate(row[accessor])}
        </span>
    ),
});
