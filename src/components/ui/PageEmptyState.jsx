import React from 'react';
import EmptyState from './EmptyState';
import { getPageEmptyState } from '../../config/pageEmptyStates';
import { cn } from '../../utils/cn';

const PageEmptyState = ({
    page,
    variant = 'initial',
    title,
    description,
    icon,
    primaryActionLabel,
    secondaryActionLabel,
    onPrimaryAction,
    onSecondaryAction,
    className,
    fill = true,
}) => {
    const config = page ? getPageEmptyState(page, variant) : null;
    const resolved = {
        title: title ?? config?.title ?? 'No results found',
        description: description ?? config?.description ?? 'No content to display.',
        icon: icon ?? config?.icon ?? 'mdi-folder-search-outline',
        primaryActionLabel: primaryActionLabel ?? (variant === 'initial' ? config?.primaryActionLabel : undefined),
        secondaryActionLabel,
    };

    return (
        <div className={cn('flex items-center justify-center px-6 py-12', fill && 'min-h-[280px] flex-1', className)}>
            <EmptyState
                {...resolved}
                onPrimaryAction={onPrimaryAction}
                onSecondaryAction={onSecondaryAction}
            />
        </div>
    );
};

export default PageEmptyState;
