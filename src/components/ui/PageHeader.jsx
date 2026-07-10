import React from 'react';
import { useNavigate } from 'react-router-dom';
import IconButton from './IconButton';
import { cn } from '../../utils/cn';

const PageHeader = ({
    title,
    description,
    backTo,
    actions = [],
    className,
}) => {
    const navigate = useNavigate();

    const handleBack = () => {
        if (backTo === -1) navigate(-1);
        else if (backTo) navigate(backTo);
    };

    return (
        <div className={cn('flex flex-col gap-4 mb-8', className)}>
            <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3 min-w-0">
                    {(backTo || backTo === -1) && (
                        <IconButton
                            icon="mdi-arrow-left"
                            tooltip="Go back"
                            onClick={handleBack}
                            className="mt-1 shrink-0"
                        />
                    )}
                    <div className="min-w-0">
                        <h1 className="text-2xl lg:text-3xl font-bold text-slate-900 truncate">{title}</h1>
                        {description && (
                            <p className="text-slate-500 mt-1 text-sm lg:text-base">{description}</p>
                        )}
                    </div>
                </div>
                {actions.length > 0 && (
                    <div className="flex items-center gap-2 shrink-0">
                        {actions.map((action, i) => (
                            <IconButton
                                key={i}
                                icon={action.icon}
                                tooltip={action.tooltip}
                                onClick={action.onClick}
                                disabled={action.disabled}
                                variant={action.variant || (action.primary ? 'primary' : 'default')}
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default PageHeader;
