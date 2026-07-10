import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import IconButton from './IconButton';
import { cn } from '../../utils/cn';

const FormWizardLayout = ({
    title,
    subtitle,
    backTo,
    steps,
    onSubmit,
    isSubmitting = false,
    submitLabel = 'Save',
    cancelTo,
    banner,
    loading = false,
    canProceed,
}) => {
    const navigate = useNavigate();
    const [currentStep, setCurrentStep] = useState(0);
    const isLastStep = currentStep === steps.length - 1;
    const progress = steps.length > 1
        ? Math.round((currentStep / (steps.length - 1)) * 100)
        : 100;

    const handleBack = () => {
        if (backTo === -1) navigate(-1);
        else if (backTo) navigate(backTo);
        else if (cancelTo) navigate(cancelTo);
    };

    const goNext = () => {
        if (canProceed && !canProceed(currentStep)) return;
        if (!isLastStep) setCurrentStep((s) => s + 1);
    };

    const goPrev = () => {
        if (currentStep > 0) setCurrentStep((s) => s - 1);
        else handleBack();
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!isLastStep) {
            goNext();
            return;
        }
        onSubmit?.(e);
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-24">
                <i className="mdi mdi-loading mdi-spin text-4xl text-primary-9" />
            </div>
        );
    }

    const activeStep = steps[currentStep];

    return (
        <div className="animate-in fade-in duration-500 -mx-2 lg:-mx-4">
            {/* Top header */}
            <div className="flex flex-col gap-4 mb-6 lg:flex-row lg:items-start lg:justify-between">
                <div className="flex items-start gap-3 min-w-0">
                    <IconButton
                        icon="mdi-arrow-left"
                        tooltip="Go back"
                        onClick={handleBack}
                        className="mt-0.5 shrink-0"
                    />
                    <div className="min-w-0">
                        <h1 className="text-2xl lg:text-3xl font-bold text-slate-900">{title}</h1>
                        {subtitle && (
                            <p className="text-slate-500 mt-1 text-sm lg:text-base max-w-2xl">{subtitle}</p>
                        )}
                    </div>
                </div>
                <div className="shrink-0 w-full lg:w-48">
                    <div className="flex items-center justify-between text-xs font-semibold text-slate-500 mb-1.5">
                        <span>Progress</span>
                        <span>{progress}% Complete</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div
                            className="h-full rounded-full bg-primary-9 transition-all duration-500 ease-out"
                            style={{ width: `${progress}%` }}
                        />
                    </div>
                </div>
            </div>

            {banner}

            {/* Wizard body */}
            <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                <div className="flex flex-col lg:flex-row min-h-[520px]">
                    {/* Step sidebar */}
                    <aside className="lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-slate-100 bg-slate-50/50 p-4 lg:p-6">
                        <nav className="flex lg:flex-col overflow-x-auto lg:overflow-visible no-scrollbar">
                            {steps.map((step, index) => {
                                const isActive = index === currentStep;
                                const isCompleted = index < currentStep;
                                const isClickable = index < currentStep;
                                const isLast = index === steps.length - 1;
                                const connectorDone = index < currentStep;

                                return (
                                    <React.Fragment key={step.id}>
                                        {index > 0 && (
                                            <div
                                                className={cn(
                                                    'lg:hidden self-center w-8 h-0.5 shrink-0',
                                                    index <= currentStep ? 'bg-primary-9' : 'bg-slate-200',
                                                )}
                                            />
                                        )}
                                        <div className="flex items-start gap-3 shrink-0 lg:shrink lg:w-full">
                                            <div className="flex flex-col items-center self-stretch">
                                                <button
                                                    type="button"
                                                    disabled={!isClickable && !isActive}
                                                    onClick={() => isClickable && setCurrentStep(index)}
                                                    aria-current={isActive ? 'step' : undefined}
                                                    className={cn(
                                                        'flex h-9 w-9 items-center justify-center rounded-full border-2 transition-all shrink-0',
                                                        isActive && 'border-primary-9 bg-primary-9 text-white shadow-md shadow-primary-9/25',
                                                        isCompleted && 'border-primary-9 bg-primary-9/10 text-primary-9',
                                                        !isActive && !isCompleted && 'border-slate-200 bg-white text-slate-400',
                                                        isClickable && 'cursor-pointer',
                                                        !isClickable && !isActive && 'cursor-default',
                                                    )}
                                                >
                                                    {isCompleted ? (
                                                        <i className="mdi mdi-check text-base" />
                                                    ) : (
                                                        <i className={cn('mdi text-base', step.icon)} />
                                                    )}
                                                </button>
                                                {!isLast && (
                                                    <div
                                                        className={cn(
                                                            'hidden lg:block w-0.5 flex-1 min-h-10',
                                                            connectorDone ? 'bg-primary-9' : 'bg-slate-200',
                                                        )}
                                                    />
                                                )}
                                            </div>

                                            <button
                                                type="button"
                                                disabled={!isClickable && !isActive}
                                                onClick={() => isClickable && setCurrentStep(index)}
                                                className={cn(
                                                    'pt-1.5 text-left transition-colors',
                                                    !isLast && 'pb-6 lg:pb-10',
                                                    isClickable && 'cursor-pointer hover:text-primary-9',
                                                    !isActive && !isClickable && 'cursor-default opacity-60',
                                                )}
                                            >
                                                <span className={cn(
                                                    'text-sm font-semibold whitespace-nowrap lg:whitespace-normal',
                                                    isActive ? 'text-slate-900' : 'text-slate-500',
                                                )}>
                                                    {step.label}
                                                </span>
                                            </button>
                                        </div>
                                    </React.Fragment>
                                );
                            })}
                        </nav>
                    </aside>

                    {/* Step content */}
                    <div className="flex-1 flex flex-col min-w-0">
                        <form onSubmit={handleSubmit} className="flex flex-col flex-1">
                            <div className="flex-1 p-6 lg:p-8">
                                <div className="mb-6">
                                    <h2 className="text-xl font-bold text-slate-900">{activeStep.label}</h2>
                                    {activeStep.description && (
                                        <p className="text-sm text-slate-500 mt-1">{activeStep.description}</p>
                                    )}
                                </div>
                                <div className="max-w-2xl">
                                    {activeStep.content}
                                </div>
                            </div>

                            {/* Footer actions */}
                            <div className="flex items-center justify-between gap-3 border-t border-slate-100 px-6 lg:px-8 py-4 bg-slate-50/30">
                                <button
                                    type="button"
                                    onClick={goPrev}
                                    className="btn-secondary"
                                >
                                    {currentStep === 0 ? 'Cancel' : 'Back'}
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSubmitting || (canProceed && !canProceed(currentStep))}
                                    className="btn-primary min-w-[120px]"
                                >
                                    {isSubmitting ? (
                                        <><i className="mdi mdi-loading mdi-spin" /> Saving...</>
                                    ) : isLastStep ? (
                                        submitLabel
                                    ) : (
                                        <>Next <i className="mdi mdi-arrow-right" /></>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export const ReviewRow = ({ label, value }) => (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 py-3 border-b border-slate-50 last:border-0">
        <span className="text-sm font-medium text-slate-500">{label}</span>
        <span className="text-sm font-semibold text-slate-900 text-right">{value || '—'}</span>
    </div>
);

export default FormWizardLayout;
