import React from 'react';
import { cn } from '../../utils/cn';

const EmptyState = ({
    className,
    description,
    icon = 'mdi-folder-search-outline',
    primaryActionLabel,
    secondaryActionLabel,
    title,
    onPrimaryAction,
    onSecondaryAction,
}) => (
    <div className={cn('max-w-md mx-auto text-center px-4', className)}>
        <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-slate-100">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white shadow-sm border border-slate-200">
                <i className={cn('mdi text-3xl text-slate-400', icon)} />
            </div>
        </div>
        <h3 className="text-xl font-bold text-slate-900">{title}</h3>
        {description && (
            <p className="mt-2 text-sm leading-6 text-slate-500 max-w-sm mx-auto">{description}</p>
        )}
        {(primaryActionLabel || secondaryActionLabel) && (
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                {secondaryActionLabel && (
                    <button
                        type="button"
                        onClick={onSecondaryAction}
                        className="btn-secondary"
                    >
                        {secondaryActionLabel}
                    </button>
                )}
                {primaryActionLabel && (
                    <button
                        type="button"
                        onClick={onPrimaryAction}
                        className="btn-primary"
                    >
                        {primaryActionLabel}
                    </button>
                )}
            </div>
        )}
    </div>
);

export default EmptyState;
