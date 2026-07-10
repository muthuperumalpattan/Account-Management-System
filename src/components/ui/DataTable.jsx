import React, { useMemo, useState, useRef, useCallback, useEffect } from 'react';
import PageEmptyState from './PageEmptyState';
import IconButton from './IconButton';
import { cn } from '../../utils/cn';

const DEFAULT_WIDTH = 180;
const MIN_WIDTH = 100;

const getColumnAlign = (column) => {
    const align = column.meta?.align;
    if (align === 'right') return { header: 'text-right', cell: 'text-right', flex: 'justify-end' };
    if (align === 'center') return { header: 'text-center', cell: 'text-center', flex: 'justify-center' };
    if (column.meta?.headerClassName?.includes('text-right') || column.meta?.className?.includes('text-right')) {
        return { header: 'text-right', cell: 'text-right', flex: 'justify-end' };
    }
    if (column.meta?.headerClassName?.includes('text-center') || column.meta?.className?.includes('text-center')) {
        return { header: 'text-center', cell: 'text-center', flex: 'justify-center' };
    }
    return { header: 'text-left', cell: 'text-left', flex: 'justify-start' };
};

const ColumnMenu = ({ column, onSort, onMoveLeft, onMoveRight, onHide, onClose, position }) => {
    const ref = useRef(null);

    useEffect(() => {
        const handleClick = (e) => {
            if (ref.current && !ref.current.contains(e.target)) onClose();
        };
        document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, [onClose]);

    if (!position) return null;

    return (
        <div
            ref={ref}
            style={{ top: position.top, left: position.left }}
            className="fixed z-50 w-48 rounded-xl border border-slate-200 bg-white py-1 shadow-xl"
        >
            <button type="button" onClick={() => { onSort('asc'); onClose(); }} className="flex w-full items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50">
                <i className="mdi mdi-arrow-up text-base" /> Sort ascending
            </button>
            <button type="button" onClick={() => { onSort('desc'); onClose(); }} className="flex w-full items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50">
                <i className="mdi mdi-arrow-down text-base" /> Sort descending
            </button>
            <div className="my-1 border-t border-slate-100" />
            <button type="button" onClick={() => { onMoveLeft(); onClose(); }} className="flex w-full items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50">
                <i className="mdi mdi-arrow-left text-base" /> Move left
            </button>
            <button type="button" onClick={() => { onMoveRight(); onClose(); }} className="flex w-full items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50">
                <i className="mdi mdi-arrow-right text-base" /> Move right
            </button>
            <div className="my-1 border-t border-slate-100" />
            <button type="button" onClick={() => { onHide(); onClose(); }} className="flex w-full items-center gap-2 px-3 py-2 text-sm text-rose-600 hover:bg-rose-50">
                <i className="mdi mdi-eye-off-outline text-base" /> Hide column
            </button>
        </div>
    );
};

const ColumnsPanel = ({ columns, visibility, onToggle, onShowAll, onClose }) => {
    const ref = useRef(null);

    useEffect(() => {
        const handleClick = (e) => {
            if (ref.current && !ref.current.contains(e.target)) onClose();
        };
        document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, [onClose]);

    const visibleCount = Object.values(visibility).filter(Boolean).length;

    return (
        <div ref={ref} className="absolute right-0 top-full z-50 mt-2 w-64 rounded-xl border border-slate-200 bg-white p-3 shadow-xl">
            <div className="mb-3 flex items-center justify-between">
                <p className="text-sm font-bold text-slate-900">Columns</p>
                <span className="rounded-full bg-primary-9/10 px-2 py-0.5 text-[10px] font-black text-primary-9">{visibleCount}</span>
            </div>
            <div className="max-h-64 space-y-1 overflow-auto">
                {columns.map((col) => {
                    const key = col.id || col.accessorKey;
                    return (
                        <label key={key} className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-2 hover:bg-slate-50">
                            <input
                                type="checkbox"
                                checked={visibility[key] !== false}
                                onChange={() => onToggle(key)}
                                className="h-4 w-4 rounded border-slate-300 text-primary-9 focus:ring-primary-9/30"
                            />
                            <span className="text-sm font-medium text-slate-700">{col.header}</span>
                        </label>
                    );
                })}
            </div>
            <button type="button" onClick={onShowAll} className="mt-3 w-full rounded-lg border border-slate-200 py-2 text-xs font-bold uppercase tracking-wider text-slate-600 hover:bg-slate-50">
                Show all
            </button>
        </div>
    );
};

const getSortValue = (row, column) => {
    if (column.sortValue) return column.sortValue(row);
    if (column.accessorKey) return row[column.accessorKey];
    return '';
};

const DataTable = ({
    columns: initialColumns,
    data,
    isLoading = false,
    isReloading = false,
    emptyPage,
    emptyVariant = 'initial',
    onEmptyPrimaryAction,
    onReload,
    searchPlaceholder = 'Search...',
    stickyHeader = true,
    tableBodyMaxHeight = 'calc(100vh - 340px)',
    getRowId = (row, index) => row.id ?? index,
    globalFilterFn,
    toolbarActions = [],
}) => {
    const [globalFilter, setGlobalFilter] = useState('');
    const [sorting, setSorting] = useState({ key: null, direction: 'asc' });
    const [columnOrder, setColumnOrder] = useState(() => initialColumns.map((c) => c.id || c.accessorKey));
    const [columnVisibility, setColumnVisibility] = useState(() =>
        Object.fromEntries(initialColumns.map((c) => [c.id || c.accessorKey, c.defaultVisible !== false]))
    );
    const [columnWidths, setColumnWidths] = useState(() =>
        Object.fromEntries(initialColumns.map((c) => [c.id || c.accessorKey, c.size || DEFAULT_WIDTH]))
    );
    const [showColumnsPanel, setShowColumnsPanel] = useState(false);
    const [columnMenu, setColumnMenu] = useState(null);
    const resizingRef = useRef(null);

    const columns = useMemo(() => {
        const map = Object.fromEntries(initialColumns.map((c) => [c.id || c.accessorKey, c]));
        return columnOrder.map((id) => map[id]).filter(Boolean);
    }, [initialColumns, columnOrder]);

    const visibleColumns = useMemo(
        () => columns.filter((c) => columnVisibility[c.id || c.accessorKey] !== false),
        [columns, columnVisibility]
    );

    const filteredData = useMemo(() => {
        const query = globalFilter.trim().toLowerCase();
        if (!query) return data;
        return data.filter((row) => {
            if (globalFilterFn) return globalFilterFn(row, query);
            return initialColumns.some((column) => {
                const value = getSortValue(row, column);
                return String(value ?? '').toLowerCase().includes(query);
            });
        });
    }, [initialColumns, data, globalFilter, globalFilterFn]);

    const sortedData = useMemo(() => {
        if (!sorting.key) return filteredData;
        const column = initialColumns.find((col) => (col.id || col.accessorKey) === sorting.key);
        if (!column) return filteredData;

        return [...filteredData].sort((a, b) => {
            const aValue = getSortValue(a, column);
            const bValue = getSortValue(b, column);
            if (typeof aValue === 'number' && typeof bValue === 'number') {
                return sorting.direction === 'asc' ? aValue - bValue : bValue - aValue;
            }
            return sorting.direction === 'asc'
                ? String(aValue ?? '').localeCompare(String(bValue ?? ''))
                : String(bValue ?? '').localeCompare(String(aValue ?? ''));
        });
    }, [initialColumns, filteredData, sorting]);

    const moveColumn = useCallback((key, direction) => {
        setColumnOrder((order) => {
            const visibleKeys = order.filter((id) => columnVisibility[id] !== false);
            const visibleIndex = visibleKeys.indexOf(key);
            if (visibleIndex < 0) return order;

            const swapVisibleIndex = direction === 'left' ? visibleIndex - 1 : visibleIndex + 1;
            if (swapVisibleIndex < 0 || swapVisibleIndex >= visibleKeys.length) return order;

            const swapKey = visibleKeys[swapVisibleIndex];
            const index = order.indexOf(key);
            const swapIndex = order.indexOf(swapKey);
            if (index < 0 || swapIndex < 0) return order;

            const next = [...order];
            [next[index], next[swapIndex]] = [next[swapIndex], next[index]];
            return next;
        });
    }, [columnVisibility]);

    const startResize = useCallback((key, startX) => {
        const startWidth = columnWidths[key] || DEFAULT_WIDTH;
        resizingRef.current = { key, startX, startWidth };

        const onMove = (e) => {
            if (!resizingRef.current) return;
            const diff = e.clientX - resizingRef.current.startX;
            const newWidth = Math.max(MIN_WIDTH, resizingRef.current.startWidth + diff);
            setColumnWidths((prev) => ({ ...prev, [resizingRef.current.key]: newWidth }));
        };

        const onUp = () => {
            resizingRef.current = null;
            document.removeEventListener('mousemove', onMove);
            document.removeEventListener('mouseup', onUp);
        };

        document.addEventListener('mousemove', onMove);
        document.addEventListener('mouseup', onUp);
    }, [columnWidths]);

    const hasData = data.length > 0;
    const hasFilteredRows = sortedData.length > 0;
    const isFiltered = Boolean(globalFilter.trim());
    const showInitialLoading = isLoading && !hasData;
    const showEmptyPanel = !isLoading && !hasFilteredRows;
    const resolvedEmptyVariant = isFiltered ? 'filtered' : emptyVariant;
    const visibleCount = visibleColumns.length;

    return (
        <div className="flex w-full flex-col">
            <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="relative w-full lg:max-w-sm">
                    <input
                        type="text"
                        value={globalFilter}
                        onChange={(e) => setGlobalFilter(e.target.value)}
                        placeholder={searchPlaceholder}
                        className="form-control pr-10"
                    />
                    <span className="pointer-events-none absolute right-3 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center text-slate-400">
                        <i className="mdi mdi-magnify text-lg leading-none" />
                    </span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="relative">
                        <IconButton
                            icon="mdi-view-column-outline"
                            tooltip={`Columns (${visibleCount})`}
                            onClick={() => setShowColumnsPanel(!showColumnsPanel)}
                        />
                        {showColumnsPanel && (
                            <ColumnsPanel
                                columns={columns}
                                visibility={columnVisibility}
                                onToggle={(key) => setColumnVisibility((prev) => ({ ...prev, [key]: prev[key] === false }))}
                                onShowAll={() => setColumnVisibility(Object.fromEntries(columns.map((c) => [c.id || c.accessorKey, true])))}
                                onClose={() => setShowColumnsPanel(false)}
                            />
                        )}
                    </div>
                    {onReload && (
                        <IconButton
                            icon="mdi-refresh"
                            tooltip="Refresh"
                            onClick={onReload}
                            disabled={isReloading}
                            className={isReloading ? '[&_i]:animate-spin' : ''}
                        />
                    )}
                    {toolbarActions.map((action, i) => (
                        <IconButton key={i} {...action} />
                    ))}
                </div>
            </div>

            <div className="flex w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                {showInitialLoading ? (
                    <div className="flex min-h-[320px] flex-1 flex-col items-center justify-center gap-3 p-12">
                        <div className="h-14 w-14 animate-pulse rounded-full bg-slate-200" />
                        <div className="h-4 w-56 animate-pulse rounded bg-slate-200" />
                        <div className="h-3 w-72 animate-pulse rounded bg-slate-100" />
                    </div>
                ) : showEmptyPanel ? (
                    <PageEmptyState
                        page={emptyPage}
                        variant={resolvedEmptyVariant}
                        onPrimaryAction={onEmptyPrimaryAction}
                        fill
                    />
                ) : (
                    <div
                        className="relative w-full overflow-auto"
                        style={{ maxHeight: tableBodyMaxHeight }}
                    >
                        <table
                            key={columnOrder.join('|')}
                            className="w-full border-collapse text-left"
                            style={{ minWidth: '100%' }}
                        >
                            <colgroup>
                                {visibleColumns.map((column) => {
                                    const key = column.id || column.accessorKey;
                                    return (
                                        <col
                                            key={key}
                                            style={{
                                                width: columnWidths[key] || DEFAULT_WIDTH,
                                                minWidth: MIN_WIDTH,
                                            }}
                                        />
                                    );
                                })}
                            </colgroup>
                            <thead className={cn(stickyHeader && 'sticky top-0 z-20 bg-slate-50/95 backdrop-blur-sm')}>
                                <tr className="border-b border-slate-200">
                                    {visibleColumns.map((column) => {
                                        const key = column.id || column.accessorKey;
                                        const isSorted = sorting.key === key;
                                        const align = getColumnAlign(column);
                                        return (
                                            <th
                                                key={key}
                                                className={cn(
                                                    'relative px-4 py-3 text-xs font-bold uppercase tracking-wider text-slate-500',
                                                    align.header,
                                                    column.meta?.headerClassName,
                                                )}
                                            >
                                                <div className={cn('flex items-center gap-1 w-full', align.flex)}>
                                                    {column.enableSorting === false ? (
                                                        <span>{column.header}</span>
                                                    ) : (
                                                        <button
                                                            type="button"
                                                            className={cn('inline-flex items-center gap-1 hover:text-primary-9', align.flex)}
                                                            onClick={(e) => {
                                                                const rect = e.currentTarget.getBoundingClientRect();
                                                                setColumnMenu({ key, top: rect.bottom + 4, left: rect.left });
                                                            }}
                                                        >
                                                            <span>{column.header}</span>
                                                            <i className={cn(
                                                                'mdi text-sm shrink-0',
                                                                isSorted ? (sorting.direction === 'asc' ? 'mdi-arrow-up' : 'mdi-arrow-down') : 'mdi-unfold-more-horizontal'
                                                            )} />
                                                        </button>
                                                    )}
                                                </div>
                                                <div
                                                    role="separator"
                                                    onMouseDown={(e) => { e.preventDefault(); startResize(key, e.clientX); }}
                                                    className="absolute right-0 top-0 h-full w-1.5 cursor-col-resize hover:bg-primary-9/30 active:bg-primary-9/50"
                                                />
                                            </th>
                                        );
                                    })}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {sortedData.map((row, index) => (
                                    <tr key={getRowId(row, index)} className="transition-colors hover:bg-slate-50/70">
                                        {visibleColumns.map((column) => {
                                            const key = column.id || column.accessorKey;
                                            const align = getColumnAlign(column);
                                            return (
                                                <td
                                                    key={key}
                                                    className={cn('px-4 py-3 align-middle', align.cell, column.meta?.className)}
                                                >
                                                    <div className={cn('flex items-center w-full min-w-0', align.flex)}>
                                                        {column.cell
                                                            ? column.cell({ row, value: column.accessorKey ? row[column.accessorKey] : undefined })
                                                            : row[column.accessorKey]}
                                                    </div>
                                                </td>
                                            );
                                        })}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {!showInitialLoading && hasData && (
                <div className="mt-3 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-400">
                    <span>Showing {sortedData.length} of {data.length} rows</span>
                    {isFiltered && <span>Filtered results</span>}
                </div>
            )}

            {columnMenu && (
                <ColumnMenu
                    column={visibleColumns.find((c) => (c.id || c.accessorKey) === columnMenu.key)}
                    position={columnMenu}
                    onSort={(dir) => setSorting({ key: columnMenu.key, direction: dir })}
                    onMoveLeft={() => moveColumn(columnMenu.key, 'left')}
                    onMoveRight={() => moveColumn(columnMenu.key, 'right')}
                    onHide={() => setColumnVisibility((prev) => ({ ...prev, [columnMenu.key]: false }))}
                    onClose={() => setColumnMenu(null)}
                />
            )}
        </div>
    );
};

export default DataTable;
