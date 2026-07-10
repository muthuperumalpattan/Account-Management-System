import React, { useState, useRef, useEffect } from 'react';
import { cn } from '../../utils/cn';

export const FormField = ({ label, required, hint, error, children, className }) => (
    <div className={cn('space-y-1.5', className)}>
        {label && (
            <label className="block text-sm font-semibold text-slate-700">
                {label}
                {required && <span className="text-rose-500 ml-0.5">*</span>}
            </label>
        )}
        {children}
        {hint && !error && <p className="text-xs text-slate-400">{hint}</p>}
        {error && <p className="text-xs text-rose-500 font-medium">{error}</p>}
    </div>
);

export const Input = React.forwardRef(({ className, ...props }, ref) => (
    <input ref={ref} className={cn('form-control', className)} {...props} />
));
Input.displayName = 'Input';

export const Textarea = React.forwardRef(({ className, ...props }, ref) => (
    <textarea ref={ref} className={cn('form-control resize-none', className)} {...props} />
));
Textarea.displayName = 'Textarea';

export const Select = ({ value, onChange, options = [], placeholder = 'Select...', className, disabled = false }) => {
    const [open, setOpen] = useState(false);
    const ref = useRef(null);

    useEffect(() => {
        const handleClick = (e) => {
            if (ref.current && !ref.current.contains(e.target)) setOpen(false);
        };
        document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, []);

    const selected = options.find((o) => o.value === value);

    return (
        <div ref={ref} className={cn('relative', className)}>
            <button
                type="button"
                disabled={disabled}
                onClick={() => !disabled && setOpen(!open)}
                className={cn(
                    'form-control flex items-center justify-between text-left',
                    open && 'border-primary-9 ring-2 ring-primary-9/20',
                    disabled && 'opacity-60 cursor-not-allowed bg-slate-50',
                )}
            >
                <span className={cn(!selected && 'text-slate-400')}>
                    {selected ? selected.label : placeholder}
                </span>
                <i className={cn('mdi mdi-chevron-down text-slate-400 transition-transform', open && 'rotate-180')} />
            </button>
            {open && (
                <div className="absolute z-50 mt-1 w-full rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl">
                    {options.map((option) => (
                        <button
                            key={option.value}
                            type="button"
                            onClick={() => { onChange(option.value); setOpen(false); }}
                            className={cn(
                                'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-all hover:bg-slate-50',
                                value === option.value && 'bg-primary-9/5'
                            )}
                        >
                            <span className={cn(
                                'flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2',
                                value === option.value ? 'border-primary-9 bg-primary-9' : 'border-slate-300'
                            )}>
                                {value === option.value && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                            </span>
                            <span className={cn('font-medium', value === option.value ? 'text-primary-9' : 'text-slate-700')}>
                                {option.label}
                            </span>
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};

export const PasswordInput = React.forwardRef(({ className, ...props }, ref) => {
    const [visible, setVisible] = useState(false);
    return (
        <div className="relative">
            <input
                ref={ref}
                type={visible ? 'text' : 'password'}
                className={cn('form-control pr-11', className)}
                {...props}
            />
            <button
                type="button"
                onClick={() => setVisible(!visible)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                tabIndex={-1}
            >
                <i className={cn('mdi text-lg', visible ? 'mdi-eye-off-outline' : 'mdi-eye-outline')} />
            </button>
        </div>
    );
});
PasswordInput.displayName = 'PasswordInput';

export const FormCard = ({ title, description, children, className }) => (
    <div className={cn('card border-slate-200 shadow-sm', className)}>
        {(title || description) && (
            <div className="mb-6 pb-4 border-b border-slate-100">
                {title && <h2 className="text-lg font-bold text-slate-900">{title}</h2>}
                {description && <p className="text-sm text-slate-500 mt-1">{description}</p>}
            </div>
        )}
        {children}
    </div>
);
