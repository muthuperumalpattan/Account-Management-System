import React, { useMemo, useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import api from '../services/api';
import LedgerSkeleton from '../components/skeletons/LedgerSkeleton';
import DataTable from '../components/ui/DataTable';
import PageHeader from '../components/ui/PageHeader';
import StatusBadge, { getEntityPaymentStatus } from '../components/ui/StatusBadge';
import { buildLedgerEntries, getEntityBalance } from '../utils/ledger';
import { formatDisplayDate } from '../utils/date';
import { createdAtColumn } from '../utils/tableColumns';

const Ledger = () => {
    const { type, id } = useParams();
    const [entity, setEntity] = useState(null);
    const [transactions, setTransactions] = useState([]);
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isReloading, setIsReloading] = useState(false);

    const fetchData = useCallback(async ({ silent = false } = {}) => {
        const entityQuery = type === 'customer' ? `customerId=${id}` : `supplierId=${id}`;

        try {
            if (!silent) {
                setLoading(true);
                setEntity(null);
                setTransactions([]);
                setPayments([]);
            } else {
                setIsReloading(true);
            }

            const [entityRes, transRes, payRes] = await Promise.allSettled([
                api.get(`/${type}s/${id}`),
                api.get(`/transactions?${entityQuery}`),
                api.get(`/payments?${entityQuery}`),
            ]);

            if (entityRes.status === 'fulfilled') {
                setEntity(entityRes.value.data);
            } else {
                setEntity(null);
                console.error('Error fetching ledger entity', entityRes.reason);
            }

            setTransactions(transRes.status === 'fulfilled' ? transRes.value.data : []);
            if (transRes.status === 'rejected') {
                console.error('Error fetching ledger transactions', transRes.reason);
            }

            setPayments(payRes.status === 'fulfilled' ? payRes.value.data : []);
            if (payRes.status === 'rejected') {
                console.error('Error fetching ledger payments', payRes.reason);
            }
        } catch (err) {
            console.error('Error fetching ledger', err);
        } finally {
            setLoading(false);
            setIsReloading(false);
        }
    }, [id, type]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const ledgerEntries = useMemo(() => {
        if (!entity) return [];
        return buildLedgerEntries({
            entity,
            transactions,
            payments,
            entityType: type,
        });
    }, [entity, payments, transactions, type]);

    const currentBalance = entity ? getEntityBalance(entity) : 0;
    const entityStatus = entity ? getEntityPaymentStatus(entity) : 'unpaid';

    const columns = useMemo(() => [
        {
            id: 'details',
            header: 'Details',
            sortValue: (row) => `${row.title} ${row.description}`,
            cell: ({ row }) => (
                <div className="min-w-[220px]">
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                        {formatDisplayDate(row.date)}
                    </p>
                    <p className="font-bold text-slate-900">{row.title}</p>
                    <p className="text-xs text-slate-500">{row.description}</p>
                </div>
            ),
        },
        {
            id: 'debit',
            header: 'Debit (+)',
            meta: { headerClassName: 'text-right', className: 'text-right' },
            sortValue: (row) => row.debit,
            cell: ({ row }) => (
                <span className="font-black text-rose-600 tabular-nums">
                    {row.debit > 0 ? `$${row.debit.toFixed(2)}` : '-'}
                </span>
            ),
        },
        {
            id: 'credit',
            header: 'Credit (-)',
            meta: { headerClassName: 'text-right', className: 'text-right' },
            sortValue: (row) => row.credit,
            cell: ({ row }) => (
                <span className="font-black text-emerald-600 tabular-nums">
                    {row.credit > 0 ? `$${row.credit.toFixed(2)}` : '-'}
                </span>
            ),
        },
        {
            id: 'status',
            header: 'Status',
            meta: { headerClassName: 'text-center', className: 'text-center' },
            sortValue: (row) => row.status,
            cell: ({ row }) => <StatusBadge status={row.status} />,
        },
        createdAtColumn(),
        {
            id: 'balance',
            header: 'Balance',
            meta: { headerClassName: 'text-right', className: 'text-right' },
            sortValue: (row) => row.balance,
            cell: ({ row }) => (
                <span className={`font-black tabular-nums ${row.balance >= 0 ? 'text-slate-900' : 'text-rose-600'}`}>
                    ${Math.abs(row.balance).toFixed(2)}
                </span>
            ),
        },
    ], []);

    if (loading) return <LedgerSkeleton />;
    if (!entity) {
        return (
            <div className="text-center py-20 text-error-main font-bold">
                {type === 'customer' ? 'Customer' : 'Supplier'} not found
            </div>
        );
    }

    return (
        <div className="animate-in fade-in duration-500">
            <PageHeader
                title={entity.name}
                description={`${type === 'customer' ? 'Customer' : 'Supplier'} statement · ${entity.phone}`}
                backTo={type === 'customer' ? '/customers' : '/suppliers'}
                actions={[
                    { icon: 'mdi-printer-outline', tooltip: 'Print ledger', onClick: () => window.print() },
                ]}
            />

            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6">
                <div className="flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-lg ${type === 'customer' ? 'bg-blue-600' : 'bg-purple-600'}`}>
                        <i className={`mdi ${type === 'customer' ? 'mdi-account' : 'mdi-truck'} text-2xl`} />
                    </div>
                    <StatusBadge status={entityStatus} />
                </div>
                <div className="p-4 lg:px-6 lg:py-4 bg-slate-900 rounded-2xl text-white shadow-lg">
                    <p className="text-[10px] uppercase font-black text-slate-400 tracking-widest mb-1">Current Balance</p>
                    <div className="flex items-baseline gap-2">
                        <h2 className="text-2xl font-black tabular-nums">${Math.abs(currentBalance).toFixed(2)}</h2>
                        <span className={`text-xs font-black px-2 py-0.5 rounded ${currentBalance >= 0 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
                            {currentBalance >= 0 ? 'DR' : 'CR'}
                        </span>
                    </div>
                </div>
            </div>

            <DataTable
                columns={columns}
                data={ledgerEntries}
                isLoading={false}
                isReloading={isReloading}
                emptyPage="ledger"
                onReload={() => fetchData({ silent: true })}
                searchPlaceholder="Search ledger entries..."
                getRowId={(row) => row.id}
                tableBodyMaxHeight="calc(100vh - 360px)"
            />
        </div>
    );
};

export default Ledger;
