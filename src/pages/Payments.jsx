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

const Payments = () => {
    const [payments, setPayments] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [suppliers, setSuppliers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isReloading, setIsReloading] = useState(false);
    const navigate = useNavigate();

    const fetchData = useCallback(async ({ silent = false } = {}) => {
        try {
            if (!silent) setLoading(true);
            else setIsReloading(true);
            const [p, c, s] = await Promise.all([
                api.get('/payments'),
                api.get('/customers'),
                api.get('/suppliers'),
            ]);
            setPayments(p.data);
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

    const getUserName = useCallback((id) => {
        const entity = customers.find((c) => c.id === id) || suppliers.find((s) => s.id === id);
        return entity?.name || 'Unknown';
    }, [customers, suppliers]);

    const columns = useMemo(() => [
        {
            id: 'recipient',
            header: 'Recipient',
            size: 240,
            sortValue: (row) => getUserName(row.userId),
            cell: ({ row }) => (
                <div>
                    <p className="font-bold text-slate-900">{getUserName(row.userId)}</p>
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">{formatDisplayDate(row.date)}</p>
                </div>
            ),
        },
        {
            id: 'payment',
            header: 'Payment',
            size: 150,
            meta: { headerClassName: 'text-right', className: 'text-right' },
            sortValue: (row) => row.amount,
            cell: ({ row }) => (
                <div className="text-right">
                    <p className="font-bold text-primary-9 tabular-nums">${row.amount.toFixed(2)}</p>
                    <p className="text-[10px] uppercase font-bold text-slate-400">{row.paymentMode}</p>
                </div>
            ),
        },
        {
            id: 'status',
            header: 'Status',
            size: 120,
            meta: { headerClassName: 'text-center', className: 'text-center' },
            cell: () => <StatusBadge status="paid" />,
        },
        createdAtColumn(),
        {
            id: 'receipt',
            header: 'Receipt',
            size: 80,
            enableSorting: false,
            meta: { headerClassName: 'text-right', className: 'text-right' },
            cell: ({ row }) => (
                row.fileId
                    ? <IconButton icon="mdi-receipt-outline" tooltip="View receipt" variant="ghost" onClick={() => navigate(`/files/${row.fileId}`)} />
                    : <span className="text-slate-300"><i className="mdi mdi-receipt-outline text-xl opacity-30" /></span>
            ),
        },
    ], [getUserName, navigate]);

    if (loading) return <TablePageSkeleton />;

    return (
        <div className="animate-in fade-in duration-500">
            <PageHeader
                title="Payments"
                description="Track settlements and paid status for customers and suppliers"
                actions={[
                    { icon: 'mdi-cash-plus', tooltip: 'Record payment', variant: 'primary', onClick: () => navigate('/payments/new') },
                ]}
            />
            <DataTable
                columns={columns}
                data={payments}
                isReloading={isReloading}
                emptyPage="payments"
                onEmptyPrimaryAction={() => navigate('/payments/new')}
                onReload={() => fetchData({ silent: true })}
                searchPlaceholder="Search payments..."
            />
        </div>
    );
};

export default Payments;
