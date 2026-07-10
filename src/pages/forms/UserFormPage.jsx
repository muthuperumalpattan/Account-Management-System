import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../services/api';
import FormWizardLayout, { ReviewRow } from '../../components/ui/FormWizardLayout';
import { FormField, Input, Select, PasswordInput } from '../../components/ui/FormControls';

const PASSWORD_MASK = '********';

export default function UserFormPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const isEdit = Boolean(id);
    const [loading, setLoading] = useState(isEdit);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formData, setFormData] = useState({ name: '', email: '', phone: '', password: '', role: 'Customer' });

    useEffect(() => {
        if (!isEdit) return;
        api.get('/users').then((res) => {
            const user = res.data.find((u) => u.id === id);
            if (user) setFormData({ ...user, password: '' });
        }).finally(() => setLoading(false));
    }, [id, isEdit]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            if (isEdit) await api.put(`/users/${id}`, formData);
            else await api.post('/users', formData);
            navigate('/users');
        } catch (err) {
            alert('Error saving user');
        } finally {
            setIsSubmitting(false);
        }
    };

    const roleOptions = [
        { value: 'Admin', label: 'Admin' },
        { value: 'Staff', label: 'Staff' },
        { value: 'Customer', label: 'Customer' },
        { value: 'Supplier', label: 'Supplier' },
    ];

    const canProceed = (step) => {
        if (step === 0) return formData.name.trim() && formData.email.trim() && formData.role;
        if (step === 1 && !isEdit) return formData.password.trim().length >= 6;
        if (step === 1 && isEdit) return true;
        return true;
    };

    const steps = [
        {
            id: 'login',
            label: 'Login Details',
            icon: 'mdi-account-key-outline',
            description: 'Capture primary identity and sign-in configuration.',
            content: (
                <div className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <FormField label="Full Name" required>
                            <Input
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                placeholder="Enter full name"
                                required
                            />
                        </FormField>
                        <FormField label="Role" required>
                            <Select
                                value={formData.role}
                                onChange={(v) => setFormData({ ...formData, role: v })}
                                options={roleOptions}
                            />
                        </FormField>
                    </div>
                    <FormField label="Email Address" required>
                        <Input
                            type="email"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            placeholder="user@company.com"
                            required
                        />
                    </FormField>
                </div>
            ),
        },
        {
            id: 'auth',
            label: 'Authentication',
            icon: 'mdi-lock-outline',
            description: isEdit
                ? 'Password is unchanged unless you enter a new one below.'
                : 'Set a secure password for sign-in access.',
            content: (
                <div className="space-y-5">
                    <FormField
                        label={isEdit ? 'New Password' : 'Password'}
                        required={!isEdit}
                        hint={isEdit ? 'Leave blank to keep current password' : 'Minimum 6 characters'}
                    >
                        <PasswordInput
                            value={formData.password}
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            placeholder={isEdit ? 'Enter new password (optional)' : 'Enter password'}
                            required={!isEdit}
                        />
                    </FormField>
                </div>
            ),
        },
        {
            id: 'review',
            label: 'Review',
            icon: 'mdi-check-circle-outline',
            description: 'Confirm all details before saving this user account.',
            content: (
                <div className="rounded-xl border border-slate-100 bg-slate-50/50 px-4">
                    <ReviewRow label="Full Name" value={formData.name} />
                    <ReviewRow label="Email" value={formData.email} />
                    <ReviewRow label="Role" value={formData.role} />
                    <ReviewRow
                        label="Password"
                        value={isEdit ? (formData.password ? PASSWORD_MASK : 'Unchanged') : PASSWORD_MASK}
                    />
                </div>
            ),
        },
    ];

    return (
        <FormWizardLayout
            title={isEdit ? 'Edit User' : 'Add User'}
            subtitle="Configure login, role access, and authentication."
            backTo="/users"
            cancelTo="/users"
            steps={steps}
            onSubmit={handleSubmit}
            isSubmitting={isSubmitting}
            submitLabel={isEdit ? 'Update User' : 'Save User'}
            loading={loading}
            canProceed={canProceed}
        />
    );
}
