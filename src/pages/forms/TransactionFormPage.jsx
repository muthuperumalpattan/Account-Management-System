import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import FormWizardLayout, { ReviewRow } from '../../components/ui/FormWizardLayout';
import { FormField, Input, Textarea, Select } from '../../components/ui/FormControls';
import { formatDisplayDate } from '../../utils/date';

const TransactionFormPage = () => {
    const navigate = useNavigate();
    const [customers, setCustomers] = useState([]);
    const [suppliers, setSuppliers] = useState([]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formData, setFormData] = useState({
        type: 'Receive',
        amount: '',
        notes: '',
        date: new Date().toISOString().split('T')[0],
        userId: '',
        file: null,
    });

    useEffect(() => {
        Promise.all([api.get('/customers'), api.get('/suppliers')]).then(([c, s]) => {
            setCustomers(c.data);
            setSuppliers(s.data);
        });
    }, []);

    const entityOptions = useMemo(() => {
        const list = formData.type === 'Receive' ? customers : suppliers;
        return list.map((e) => ({ value: e.id, label: e.name }));
    }, [customers, suppliers, formData.type]);

    const selectedEntity = (formData.type === 'Receive' ? customers : suppliers).find((e) => e.id === formData.userId);

    const handleTypeChange = (type) => {
        setFormData((prev) => ({ ...prev, type, userId: '' }));
    };

    const handleFileUpload = async (file) => {
        if (!file) return null;
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = async () => {
                try {
                    const res = await api.post('/files/upload', {
                        fileName: file.name,
                        mimeType: file.type,
                        size: file.size,
                        base64: reader.result.split(',')[1],
                    });
                    resolve(res.data.id);
                } catch (err) {
                    reject(err);
                }
            };
            reader.onerror = reject;
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            const fileId = await handleFileUpload(formData.file);
            const { file, ...dataToSend } = formData;
            dataToSend.fileId = fileId;
            dataToSend.entityType = formData.type === 'Receive' ? 'Customer' : 'Supplier';
            await api.post('/transactions', dataToSend);
            navigate('/transactions');
        } catch (err) {
            alert('Error saving transaction: ' + (err.response?.data?.message || 'Unknown error'));
        } finally {
            setIsSubmitting(false);
        }
    };

    const canProceed = (step) => {
        if (step === 0) return formData.type && formData.date && formData.userId;
        if (step === 1) return formData.amount && Number(formData.amount) > 0;
        return true;
    };

    const steps = [
        {
            id: 'type',
            label: 'Type & Entity',
            icon: 'mdi-swap-horizontal',
            description: formData.type === 'Receive'
                ? 'Select receive type and the customer for this entry.'
                : 'Select pay type and the supplier for this entry.',
            content: (
                <div className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <FormField label="Type" required>
                            <Select
                                value={formData.type}
                                onChange={handleTypeChange}
                                options={[
                                    { value: 'Receive', label: 'Receive (from Customer)' },
                                    { value: 'Pay', label: 'Pay (to Supplier)' },
                                ]}
                            />
                        </FormField>
                        <FormField label="Date" required>
                            <Input
                                type="date"
                                value={formData.date}
                                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                required
                            />
                        </FormField>
                    </div>
                    <FormField
                        label={formData.type === 'Receive' ? 'Customer' : 'Supplier'}
                        required
                        hint={formData.type === 'Receive' ? 'Only customers are shown for Receive entries' : 'Only suppliers are shown for Pay entries'}
                    >
                        <Select
                            value={formData.userId}
                            onChange={(v) => setFormData({ ...formData, userId: v })}
                            options={entityOptions}
                            placeholder={formData.type === 'Receive' ? 'Select customer' : 'Select supplier'}
                        />
                    </FormField>
                </div>
            ),
        },
        {
            id: 'amount',
            label: 'Amount & Details',
            icon: 'mdi-cash',
            description: 'Enter the transaction amount and optional notes or attachment.',
            content: (
                <div className="space-y-5">
                    <FormField label="Amount" required>
                        <Input
                            type="number"
                            step="0.01"
                            value={formData.amount}
                            onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                            placeholder="0.00"
                            required
                        />
                    </FormField>
                    <FormField label="Notes">
                        <Textarea
                            value={formData.notes}
                            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                            rows={3}
                            placeholder="Optional description"
                        />
                    </FormField>
                    <FormField label="Attachment" hint="Upload receipt or proof document">
                        <Input
                            type="file"
                            onChange={(e) => setFormData({ ...formData, file: e.target.files[0] })}
                            className="file:mr-4 file:rounded-lg file:border-0 file:bg-primary-9/10 file:px-4 file:py-2 file:text-xs file:font-bold file:text-primary-9"
                        />
                    </FormField>
                </div>
            ),
        },
        {
            id: 'review',
            label: 'Review',
            icon: 'mdi-check-circle-outline',
            description: 'Confirm all details before posting this transaction.',
            content: (
                <div className="rounded-xl border border-slate-100 bg-slate-50/50 px-4">
                    <ReviewRow label="Type" value={formData.type === 'Receive' ? 'Receive (Customer)' : 'Pay (Supplier)'} />
                    <ReviewRow label="Date" value={formatDisplayDate(formData.date)} />
                    <ReviewRow label={formData.type === 'Receive' ? 'Customer' : 'Supplier'} value={selectedEntity?.name} />
                    <ReviewRow label="Amount" value={`$${Number(formData.amount || 0).toFixed(2)}`} />
                    <ReviewRow label="Notes" value={formData.notes || '—'} />
                    <ReviewRow label="Attachment" value={formData.file?.name || 'None'} />
                </div>
            ),
        },
    ];

    return (
        <FormWizardLayout
            title="Add Transaction"
            subtitle="Record a receive or pay entry with amount, entity, and supporting details."
            backTo="/transactions"
            cancelTo="/transactions"
            steps={steps}
            onSubmit={handleSubmit}
            isSubmitting={isSubmitting}
            submitLabel="Post Entry"
            canProceed={canProceed}
        />
    );
};

export default TransactionFormPage;
