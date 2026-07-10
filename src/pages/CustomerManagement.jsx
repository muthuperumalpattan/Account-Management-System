import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import ManagementPageSkeleton from '../components/skeletons/ManagementPageSkeleton';
import DataTable from '../components/ui/DataTable';
import PageHeader from '../components/ui/PageHeader';
import IconButton from '../components/ui/IconButton';
import StatusBadge, { getEntityPaymentStatus } from '../components/ui/StatusBadge';
import { getEntityBalance } from '../utils/ledger';
import { createdAtColumn } from '../utils/tableColumns';

const CustomerManagement = () => {
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isReloading, setIsReloading] = useState(false);
    const navigate = useNavigate();

    useEffect(() => { fetchCustomers(); }, []);

    const fetchCustomers = async ({ silent = false } = {}) => {
        try {
            if (!silent) setLoading(true);
            else setIsReloading(true);
            const res = await api.get('/customers');
            setCustomers(res.data);
        } catch (err) {
            console.error('Error fetching customers', err);
        } finally {
            setLoading(false);
            setIsReloading(false);
        }
    };

    const columns = useMemo(() => [
        {
            id: 'customer',
            header: 'Customer',
            size: 240,
            sortValue: (row) => row.name,
            cell: ({ row }) => (
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-600 shrink-0">
                        <i className="mdi mdi-account text-lg" />
                    </div>
                    <div className="min-w-0">
                        <button type="button" onClick={() => navigate(`/ledger/customer/${row.id}`)} className="font-bold text-slate-900 hover:text-primary-9 hover:underline text-left truncate block w-full">
                            {row.name}
                        </button>
                        <p className="text-xs text-slate-500 truncate">{row.phone}</p>
                    </div>
                </div>
            ),
        },
        {
            id: 'balance',
            header: 'Balance',
            size: 140,
            meta: { headerClassName: 'text-right', className: 'text-right' },
            sortValue: (row) => getEntityBalance(row),
            cell: ({ row }) => {
                const balance = getEntityBalance(row);
                return (
                    <span className={`font-bold tabular-nums ${balance >= 0 ? 'text-slate-900' : 'text-rose-600'}`}>
                        ${Math.abs(balance).toFixed(2)}
                    </span>
                );
            },
        },
        {
            id: 'status',
            header: 'Status',
            size: 120,
            meta: { headerClassName: 'text-center', className: 'text-center' },
            sortValue: (row) => getEntityPaymentStatus(row),
            cell: ({ row }) => <StatusBadge status={getEntityPaymentStatus(row)} />,
        },
        createdAtColumn(),
        {
            id: 'actions',
            header: 'Actions',
            size: 130,
            enableSorting: false,
            meta: { headerClassName: 'text-right', className: 'text-right' },
            cell: ({ row }) => (
                <div className="flex items-center justify-end gap-1">
                    <IconButton icon="mdi-book-open-variant" tooltip="View ledger" variant="ghost" onClick={() => navigate(`/ledger/customer/${row.id}`)} />
                    <IconButton icon="mdi-pencil-outline" tooltip="Edit customer" variant="ghost" onClick={() => navigate(`/customers/${row.id}/edit`)} />
                    <IconButton icon="mdi-delete-outline" tooltip="Delete customer" variant="danger" onClick={async () => { if (confirm('Delete customer?')) { await api.delete(`/customers/${row.id}`); fetchCustomers({ silent: true }); } }} />
                </div>
            ),
        },
    ], [navigate]);

    if (loading) return <ManagementPageSkeleton />;

    return (
        <div className="animate-in fade-in duration-500">
            <PageHeader
                title="Customer Management"
                description="Manage business clients, balances, and ledger entries"
                actions={[
                    { icon: 'mdi-plus', tooltip: 'Add customer', variant: 'primary', onClick: () => navigate('/customers/new') },
                ]}
            />
            <DataTable
                columns={columns}
                data={customers}
                isReloading={isReloading}
                emptyPage="customers"
                onEmptyPrimaryAction={() => navigate('/customers/new')}
                onReload={() => fetchCustomers({ silent: true })}
                searchPlaceholder="Search customers..."
            />
        </div>
    );
};

export default CustomerManagement;
