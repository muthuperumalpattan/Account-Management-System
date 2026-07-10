import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import ManagementPageSkeleton from '../components/skeletons/ManagementPageSkeleton';
import DataTable from '../components/ui/DataTable';
import PageHeader from '../components/ui/PageHeader';
import IconButton from '../components/ui/IconButton';
import { createdAtColumn } from '../utils/tableColumns';

const UserManagement = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isReloading, setIsReloading] = useState(false);
    const navigate = useNavigate();

    useEffect(() => { fetchUsers(); }, []);

    const fetchUsers = async ({ silent = false } = {}) => {
        try {
            if (!silent) setLoading(true);
            else setIsReloading(true);
            const res = await api.get('/users');
            setUsers(res.data);
        } catch (err) {
            console.error('Error fetching users', err);
        } finally {
            setLoading(false);
            setIsReloading(false);
        }
    };

    const columns = useMemo(() => [
        {
            id: 'user',
            header: 'User',
            size: 260,
            sortValue: (row) => row.name,
            cell: ({ row }) => (
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-primary-9/10 flex items-center justify-center text-primary-9 font-bold shrink-0">
                        {row.name?.[0]}
                    </div>
                    <div className="min-w-0">
                        <p className="font-bold text-slate-900 truncate">{row.name}</p>
                        <p className="text-xs text-slate-500 truncate">{row.email}</p>
                    </div>
                </div>
            ),
        },
        {
            id: 'role',
            header: 'Role',
            size: 140,
            sortValue: (row) => row.role,
            cell: ({ row }) => (
                <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${row.role === 'Admin' ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-600'}`}>
                    {row.role}
                </span>
            ),
        },
        createdAtColumn(),
        {
            id: 'actions',
            header: 'Actions',
            size: 100,
            enableSorting: false,
            meta: { headerClassName: 'text-right', className: 'text-right' },
            cell: ({ row }) => (
                <div className="flex items-center justify-end gap-1">
                    <IconButton icon="mdi-pencil-outline" tooltip="Edit user" variant="ghost" onClick={() => navigate(`/users/${row.id}/edit`)} />
                    <IconButton icon="mdi-delete-outline" tooltip="Delete user" variant="danger" onClick={async () => { if (confirm('Delete user?')) { await api.delete(`/users/${row.id}`); fetchUsers({ silent: true }); } }} />
                </div>
            ),
        },
    ], [navigate]);

    if (loading) return <ManagementPageSkeleton />;

    return (
        <div className="animate-in fade-in duration-500">
            <PageHeader
                title="User Management"
                description="Manage system access and permissions"
                actions={[
                    { icon: 'mdi-plus', tooltip: 'Add user', variant: 'primary', onClick: () => navigate('/users/new') },
                ]}
            />
            <DataTable
                columns={columns}
                data={users}
                isReloading={isReloading}
                emptyPage="users"
                onEmptyPrimaryAction={() => navigate('/users/new')}
                onReload={() => fetchUsers({ silent: true })}
                searchPlaceholder="Search users..."
            />
        </div>
    );
};

export default UserManagement;
