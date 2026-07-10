import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../services/api';
import FormWizardLayout, { ReviewRow } from '../../components/ui/FormWizardLayout';
import { FormField, Input, Textarea } from '../../components/ui/FormControls';
import { buildEntityPayload, entityFormFromRecord } from '../../utils/entityForm';

const emptyForm = { name: '', phone: '', address: '', email: '', openingBalance: 0 };

const SupplierFormPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const isEdit = Boolean(id);
    const [loading, setLoading] = useState(isEdit);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formData, setFormData] = useState(emptyForm);

    useEffect(() => {
        if (!isEdit) return;
        api.get(`/suppliers/${id}`).then((res) => {
            setFormData(entityFormFromRecord(res.data));
        }).finally(() => setLoading(false));
    }, [id, isEdit]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        const payload = buildEntityPayload(formData);
        try {
            if (isEdit) await api.put(`/suppliers/${id}`, payload);
            else await api.post('/suppliers', payload);
            navigate('/suppliers');
        } catch (err) {
            alert(err.response?.data?.message || 'Error saving supplier');
        } finally {
            setIsSubmitting(false);
        }
    };

    const canProceed = (step) => {
        if (step === 0) return formData.name.trim() && formData.phone.trim();
        if (step === 1) return formData.address.trim() && formData.openingBalance !== '';
        return true;
    };

    const steps = [
        {
            id: 'basic',
            label: 'Basic Details',
            icon: 'mdi-account-outline',
            description: 'Capture primary contact information for this supplier.',
            content: (
                <div className="space-y-5">
                    <FormField label="Company / Name" required>
                        <Input
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            placeholder="Enter company or supplier name"
                            required
                        />
                    </FormField>
                    <FormField label="Phone" required>
                        <Input
                            value={formData.phone}
                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                            placeholder="Enter phone number"
                            required
                        />
                    </FormField>
                </div>
            ),
        },
        {
            id: 'business',
            label: 'Business Detail',
            icon: 'mdi-office-building-outline',
            description: 'Set address and opening balance for vendor ledger tracking.',
            content: (
                <div className="space-y-5">
                    <FormField label="Opening Balance" required>
                        <Input
                            type="number"
                            step="0.01"
                            value={formData.openingBalance}
                            onChange={(e) => setFormData({ ...formData, openingBalance: e.target.value })}
                            placeholder="0.00"
                            required
                        />
                    </FormField>
                    <FormField label="Address" required>
                        <Textarea
                            value={formData.address}
                            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                            rows={4}
                            placeholder="Enter full address"
                            required
                        />
                    </FormField>
                </div>
            ),
        },
        {
            id: 'review',
            label: 'Review',
            icon: 'mdi-check-circle-outline',
            description: 'Confirm all details before saving this supplier.',
            content: (
                <div className="rounded-xl border border-slate-100 bg-slate-50/50 px-4">
                    <ReviewRow label="Company / Name" value={formData.name} />
                    <ReviewRow label="Phone" value={formData.phone} />
                    <ReviewRow label="Opening Balance" value={`$${Number(formData.openingBalance || 0).toFixed(2)}`} />
                    <ReviewRow label="Address" value={formData.address} />
                </div>
            ),
        },
    ];

    return (
        <FormWizardLayout
            title={isEdit ? 'Edit Supplier' : 'Add Supplier'}
            subtitle="Configure contact details, business address, and opening balance."
            backTo="/suppliers"
            cancelTo="/suppliers"
            steps={steps}
            onSubmit={handleSubmit}
            isSubmitting={isSubmitting}
            submitLabel={isEdit ? 'Update Supplier' : 'Save Supplier'}
            loading={loading}
            canProceed={canProceed}
        />
    );
};

export default SupplierFormPage;
