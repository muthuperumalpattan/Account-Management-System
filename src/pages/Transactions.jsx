import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import TablePageSkeleton from '../components/skeletons/TablePageSkeleton';
import DataTable from '../components/ui/DataTable';
import PageHeader from '../components/ui/PageHeader';
import IconButton from '../components/ui/IconButton';
import StatusBadge from '../components/ui/StatusBadge';
import { formatDisplayDate } from '../utils/date';
import { createdAtColumn } from '../utils/tableColumns';

const Transactions = () => {
    const [transactions, setTransactions] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [suppliers, setSuppliers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isReloading, setIsReloading] = useState(false);
    const navigate = useNavigate();

    const fetchData = useCallback(async ({ silent = false } = {}) => {
        try {
            if (!silent) setLoading(true);
            else setIsReloading(true);
            const [t, c, s] = await Promise.all([
                api.get('/transactions'),
                api.get('/customers'),
                api.get('/suppliers'),
            ]);
            setTransactions(t.data);
            setCustomers(c.data);
            setSuppliers(s.data);
        } catch (err) {
            console.error('Error fetching data', err);
        } finally {
            setLoading(false);
            setIsReloading(false);
        }
    }, []);

    useEffect(() => { fetchData(); }, [fetchData]);

    const resolveEntityType = useCallback((transaction) => {
        if (transaction.entityType) return transaction.entityType;
        if (customers.some((c) => c.id === transaction.userId)) return 'Customer';
        if (suppliers.some((s) => s.id === transaction.userId)) return 'Supplier';
        return transaction.type === 'Receive' ? 'Customer' : 'Supplier';
    }, [customers, suppliers]);

    const getEntityName = useCallback((id, entityType) => {
        if (entityType === 'Supplier') {
            return suppliers.find((s) => s.id === id)?.name || 'External';
        }
        if (entityType === 'Customer') {
            return customers.find((c) => c.id === id)?.name || 'External';
        }
        const entity = customers.find((c) => c.id === id) || suppliers.find((s) => s.id === id);
        return entity?.name || 'External';
    }, [customers, suppliers]);

    const goToLedger = useCallback((transaction) => {
        const entityType = resolveEntityType(transaction);
        const ledgerType = entityType === 'Supplier' ? 'supplier' : 'customer';
        navigate(`/ledger/${ledgerType}/${transaction.userId}`);
    }, [navigate, resolveEntityType]);

    const goToPayment = useCallback((transaction) => {
        const entityType = resolveEntityType(transaction);
        const params = new URLSearchParams({
            userId: transaction.userId,
            amount: String(transaction.amount),
            entityType,
            transactionId: transaction.id,
            date: transaction.date?.split('T')[0] || new Date().toISOString().split('T')[0],
        });
        navigate(`/payments/new?${params.toString()}`);
    }, [navigate, resolveEntityType]);

    const columns = useMemo(() => [
        {
            id: 'entity',
            header: 'Date & Entity',
            size: 260,
            meta: { align: 'left' },
            sortValue: (row) => `${getEntityName(row.userId, resolveEntityType(row))} ${row.date}`,
            cell: ({ row }) => (
                <div className="text-left w-full">
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">{formatDisplayDate(row.date)}</p>
                    <button
                        type="button"
                        onClick={() => goToLedger(row)}
                        className="font-bold text-slate-900 hover:text-primary-9 hover:underline text-left"
                        title="Open ledger"
                    >
                        {getEntityName(row.userId, resolveEntityType(row))}
                    </button>
                    <p className="text-xs text-slate-500 truncate">{row.notes || 'No description'}</p>
                </div>
            ),
        },
        {
            id: 'type',
            header: 'Type',
            size: 120,
            meta: { align: 'center' },
            sortValue: (row) => row.type,
            cell: ({ row }) => (
                <span className={`inline-flex px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${row.type === 'Receive' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-rose-50 text-rose-700 border-rose-200'}`}>
                    {row.type}
                </span>
            ),
        },
        {
            id: 'amount',
            header: 'Amount',
            size: 130,
            meta: { align: 'right' },
            sortValue: (row) => row.amount,
            cell: ({ row }) => (
                <span className={`font-bold tabular-nums ${row.type === 'Receive' ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {row.type === 'Receive' ? '+' : '-'}${row.amount.toFixed(2)}
                </span>
            ),
        },
        {
            id: 'status',
            header: 'Status',
            size: 130,
            meta: { align: 'center' },
            sortValue: (row) => row.type,
            cell: ({ row }) => {
                const isUnpaid = row.type === 'Pay';
                return (
                    <StatusBadge
                        status={row.type === 'Receive' ? 'received' : 'unpaid'}
                        label={row.type === 'Receive' ? 'Received' : 'Unpaid'}
                        onClick={isUnpaid ? () => goToPayment(row) : undefined}
                        title={isUnpaid ? 'Click to record payment for this entry' : undefined}
                    />
                );
            },
        },
        createdAtColumn(),
        {
            id: 'proof',
            header: 'Proof',
            size: 80,
            enableSorting: false,
            meta: { align: 'right' },
            cell: ({ row }) => (
                row.fileId
                    ? <IconButton icon="mdi-file-eye-outline" tooltip="View document" variant="ghost" onClick={() => navigate(`/files/${row.fileId}`)} />
                    : <span className="text-slate-300"><i className="mdi mdi-file-hidden text-xl opacity-30" /></span>
            ),
        },
    ], [getEntityName, goToLedger, goToPayment, navigate, resolveEntityType]);

    if (loading) return <TablePageSkeleton />;

    return (
        <div className="animate-in fade-in duration-500">
            <PageHeader
                title="Transactions"
                description="Log and track business activities — click Unpaid to record payment"
                actions={[
                    { icon: 'mdi-plus', tooltip: 'New entry', variant: 'primary', onClick: () => navigate('/transactions/new') },
                ]}
            />
            <DataTable
                columns={columns}
                data={transactions}
                isReloading={isReloading}
                emptyPage="transactions"
                onEmptyPrimaryAction={() => navigate('/transactions/new')}
                onReload={() => fetchData({ silent: true })}
                searchPlaceholder="Search transactions..."
            />
        </div>
    );
};

export default Transactions;
