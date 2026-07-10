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

const SupplierManagement = () => {
    const [suppliers, setSuppliers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isReloading, setIsReloading] = useState(false);
    const navigate = useNavigate();

    useEffect(() => { fetchSuppliers(); }, []);

    const fetchSuppliers = async ({ silent = false } = {}) => {
        try {
            if (!silent) setLoading(true);
            else setIsReloading(true);
            const res = await api.get('/suppliers');
            setSuppliers(res.data);
        } catch (err) {
            console.error('Error fetching suppliers', err);
        } finally {
            setLoading(false);
            setIsReloading(false);
        }
    };

    const columns = useMemo(() => [
        {
            id: 'supplier',
            header: 'Supplier',
            size: 240,
            sortValue: (row) => row.name,
            cell: ({ row }) => (
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-600 shrink-0">
                        <i className="mdi mdi-truck text-lg" />
                    </div>
                    <div className="min-w-0">
                        <button type="button" onClick={() => navigate(`/ledger/supplier/${row.id}`)} className="font-bold text-slate-900 hover:text-primary-9 hover:underline text-left truncate block w-full">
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
                return <span className={`font-bold tabular-nums ${balance >= 0 ? 'text-slate-900' : 'text-rose-600'}`}>${Math.abs(balance).toFixed(2)}</span>;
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
                    <IconButton icon="mdi-book-open-variant" tooltip="View ledger" variant="ghost" onClick={() => navigate(`/ledger/supplier/${row.id}`)} />
                    <IconButton icon="mdi-pencil-outline" tooltip="Edit supplier" variant="ghost" onClick={() => navigate(`/suppliers/${row.id}/edit`)} />
                    <IconButton icon="mdi-delete-outline" tooltip="Delete supplier" variant="danger" onClick={async () => { if (confirm('Delete supplier?')) { await api.delete(`/suppliers/${row.id}`); fetchSuppliers({ silent: true }); } }} />
                </div>
            ),
        },
    ], [navigate]);

    if (loading) return <ManagementPageSkeleton />;

    return (
        <div className="animate-in fade-in duration-500">
            <PageHeader
                title="Supplier Management"
                description="Manage vendors, balances, and payment history"
                actions={[
                    { icon: 'mdi-plus', tooltip: 'Add supplier', variant: 'primary', onClick: () => navigate('/suppliers/new') },
                ]}
            />
            <DataTable
                columns={columns}
                data={suppliers}
                isReloading={isReloading}
                emptyPage="suppliers"
                onEmptyPrimaryAction={() => navigate('/suppliers/new')}
                onReload={() => fetchSuppliers({ silent: true })}
                searchPlaceholder="Search suppliers..."
            />
        </div>
    );
};

export default SupplierManagement;
