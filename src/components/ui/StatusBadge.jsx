import React from 'react';
import { cn } from '../../utils/cn';

const STATUS_STYLES = {
    paid: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    unpaid: 'border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100',
    partial: 'border-orange-200 bg-orange-50 text-orange-700',
    received: 'border-blue-200 bg-blue-50 text-blue-700',
    settled: 'border-slate-200 bg-slate-100 text-slate-600',
};

const STATUS_LABELS = {
    paid: 'Paid',
    unpaid: 'Unpaid',
    partial: 'Partial',
    received: 'Received',
    settled: 'Settled',
};

const StatusBadge = ({ status = 'unpaid', label, className, onClick, title }) => {
    const normalized = status?.toLowerCase?.() || 'unpaid';
    const style = STATUS_STYLES[normalized] || STATUS_STYLES.unpaid;
    const text = label || STATUS_LABELS[normalized] || status;
    const isClickable = Boolean(onClick);

    const classes = cn(
        'inline-flex items-center rounded-[10px] border px-3 py-1 text-[10px] font-black uppercase tracking-widest',
        style,
        isClickable && 'cursor-pointer transition-all hover:shadow-sm active:scale-95',
        className,
    );

    if (isClickable) {
        return (
            <button type="button" onClick={onClick} title={title || 'Record payment'} className={classes}>
                {text}
                <i className="mdi mdi-chevron-right text-xs ml-1 opacity-70" />
            </button>
        );
    }

    return <span className={classes}>{text}</span>;
};

export const getEntityPaymentStatus = (entity) => {
    const balance = (Number(entity?.balance) || 0) + (Number(entity?.openingBalance) || 0);
    if (Math.abs(balance) < 0.01) return 'paid';
    return 'unpaid';
};

export const getEntryPaymentStatus = (entry) => {
    if (entry.entryType === 'payment') return 'paid';
    if (entry.entryType === 'opening') return 'settled';
    return entry.status || 'unpaid';
};

export default StatusBadge;
