import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import FormWizardLayout, { ReviewRow } from '../../components/ui/FormWizardLayout';
import { FormField, Input, Select } from '../../components/ui/FormControls';
import { formatDisplayDate } from '../../utils/date';

const PaymentFormPage = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const [customers, setCustomers] = useState([]);
    const [suppliers, setSuppliers] = useState([]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [loading, setLoading] = useState(true);

    const prefilledUserId = searchParams.get('userId') || '';
    const prefilledAmount = searchParams.get('amount') || '';
    const prefilledEntityType = searchParams.get('entityType') || 'Customer';
    const prefilledDate = searchParams.get('date') || new Date().toISOString().split('T')[0];
    const linkedTransactionId = searchParams.get('transactionId') || '';
    const isFromTransaction = Boolean(linkedTransactionId);

    const [entityType, setEntityType] = useState(prefilledEntityType);
    const [formData, setFormData] = useState({
        userId: prefilledUserId,
        amount: prefilledAmount,
        date: prefilledDate,
        paymentMode: 'UPI',
        file: null,
    });

    useEffect(() => {
        Promise.all([api.get('/customers'), api.get('/suppliers')])
            .then(([c, s]) => {
                setCustomers(c.data);
                setSuppliers(s.data);
            })
            .finally(() => setLoading(false));
    }, []);

    const entityList = entityType === 'Customer' ? customers : suppliers;
    const entityOptions = entityList.map((e) => ({ value: e.id, label: e.name }));
    const selectedEntity = entityList.find((e) => e.id === formData.userId);

    const handleEntityTypeChange = (type) => {
        if (isFromTransaction) return;
        setEntityType(type);
        setFormData((prev) => ({ ...prev, userId: '' }));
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

        if (selectedEntity) {
            const pendingBalance = (Number(selectedEntity.balance) || 0) + (Number(selectedEntity.openingBalance) || 0);
            if (Number(formData.amount) > pendingBalance) {
                alert(`Amount cannot exceed the pending balance of $${pendingBalance.toFixed(2)}.`);
                setIsSubmitting(false);
                return;
            }
        }

        try {
            const fileId = await handleFileUpload(formData.file);
            const { file, ...dataToSend } = formData;
            dataToSend.fileId = fileId;
            dataToSend.entityType = entityType;
            await api.post('/payments', dataToSend);
            navigate(isFromTransaction ? '/transactions' : '/payments');
        } catch (err) {
            alert('Error saving payment: ' + (err.response?.data?.message || 'Unknown error'));
        } finally {
            setIsSubmitting(false);
        }
    };

    const canProceed = (step) => {
        if (step === 0) return formData.userId;
        if (step === 1) return formData.amount && Number(formData.amount) > 0 && formData.date && formData.paymentMode;
        return true;
    };

    const banner = isFromTransaction ? (
        <div className="mb-5 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            <i className="mdi mdi-information-outline text-lg shrink-0 mt-0.5" />
            <p>Payment details were pre-filled from the unpaid transaction. Review and save to update the payment status.</p>
        </div>
    ) : null;

    const steps = [
        {
            id: 'payto',
            label: 'Pay To',
            icon: 'mdi-account-cash-outline',
            description: 'Choose whether this payment is for a customer or supplier.',
            content: (
                <div className="space-y-5">
                    <FormField label="Pay To" required>
                        <Select
                            value={entityType}
                            onChange={handleEntityTypeChange}
                            disabled={isFromTransaction}
                            options={[
                                { value: 'Customer', label: 'Customer' },
                                { value: 'Supplier', label: 'Supplier' },
                            ]}
                        />
                    </FormField>
                    <FormField label={entityType === 'Customer' ? 'Select Customer' : 'Select Supplier'} required>
                        <Select
                            value={formData.userId}
                            onChange={(v) => setFormData({ ...formData, userId: v })}
                            disabled={isFromTransaction}
                            options={entityOptions}
                            placeholder={`Select ${entityType.toLowerCase()}`}
                        />
                    </FormField>
                </div>
            ),
        },
        {
            id: 'details',
            label: 'Payment Details',
            icon: 'mdi-credit-card-outline',
            description: 'Enter amount, date, payment method, and optional proof document.',
            content: (
                <div className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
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
                        <FormField label="Date" required>
                            <Input
                                type="date"
                                value={formData.date}
                                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                required
                            />
                        </FormField>
                    </div>
                    <FormField label="Payment Method" required>
                        <Select
                            value={formData.paymentMode}
                            onChange={(v) => setFormData({ ...formData, paymentMode: v })}
                            options={[
                                { value: 'UPI', label: 'UPI / Digital' },
                                { value: 'Cash', label: 'Cash' },
                                { value: 'Bank Transfer', label: 'Bank Transfer' },
                            ]}
                        />
                    </FormField>
                    <FormField label="Proof Document" hint="Upload payment receipt">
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
            description: 'Confirm all details before saving this payment.',
            content: (
                <div className="rounded-xl border border-slate-100 bg-slate-50/50 px-4">
                    <ReviewRow label="Pay To" value={entityType} />
                    <ReviewRow label={entityType === 'Customer' ? 'Customer' : 'Supplier'} value={selectedEntity?.name} />
                    <ReviewRow label="Amount" value={`$${Number(formData.amount || 0).toFixed(2)}`} />
                    <ReviewRow label="Date" value={formatDisplayDate(formData.date)} />
                    <ReviewRow label="Payment Method" value={formData.paymentMode} />
                    <ReviewRow label="Proof Document" value={formData.file?.name || 'None'} />
                </div>
            ),
        },
    ];

    return (
        <FormWizardLayout
            title={isFromTransaction ? 'Settle Unpaid Entry' : 'Record Payment'}
            subtitle={
                isFromTransaction
                    ? `Recording payment for ${selectedEntity?.name || 'selected entity'} — $${Number(formData.amount || 0).toFixed(2)}`
                    : 'Settle outstanding balance for a customer or supplier.'
            }
            backTo={isFromTransaction ? '/transactions' : '/payments'}
            cancelTo={isFromTransaction ? '/transactions' : '/payments'}
            steps={steps}
            onSubmit={handleSubmit}
            isSubmitting={isSubmitting}
            submitLabel="Save Payment"
            loading={loading}
            banner={banner}
            canProceed={canProceed}
        />
    );
};

export default PaymentFormPage;
