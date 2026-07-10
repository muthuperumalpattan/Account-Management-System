import React from 'react';
import Tooltip from './Tooltip';
import { cn } from '../../utils/cn';

const IconButton = ({
    icon,
    tooltip,
    onClick,
    disabled = false,
    variant = 'default',
    className,
    type = 'button',
}) => {
    const variants = {
        default: 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900',
        primary: 'border-primary-9 bg-primary-9 text-white hover:opacity-90',
        ghost: 'border-transparent bg-transparent text-slate-500 hover:bg-slate-100 hover:text-slate-800',
        danger: 'border-transparent bg-transparent text-slate-400 hover:bg-rose-50 hover:text-rose-600',
    };

    const button = (
        <button
            type={type}
            onClick={onClick}
            disabled={disabled}
            className={cn(
                'inline-flex h-9 w-9 items-center justify-center rounded-lg border transition-all disabled:opacity-40 disabled:cursor-not-allowed',
                variants[variant],
                className
            )}
        >
            <i className={cn('mdi text-lg', icon)} />
        </button>
    );

    if (!tooltip) return button;
    return <Tooltip content={tooltip}>{button}</Tooltip>;
};

export default IconButton;
