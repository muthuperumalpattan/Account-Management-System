import React, { useEffect, useState } from 'react';
import useLoadingStore from '../store/loadingStore';

const TopProgressBar = () => {
    const isLoading = useLoadingStore((state) => state.isLoading);
    const [progress, setProgress] = useState(0);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        if (isLoading) {
            setVisible(true);
            setProgress(0);
            const timer1 = setTimeout(() => setProgress(30), 100);
            const timer2 = setTimeout(() => setProgress(60), 400);
            const timer3 = setTimeout(() => setProgress(85), 1000);
            return () => {
                clearTimeout(timer1);
                clearTimeout(timer2);
                clearTimeout(timer3);
            };
        }

        setProgress(100);
        const hideTimer = setTimeout(() => {
            setVisible(false);
            setProgress(0);
        }, 400);
        return () => clearTimeout(hideTimer);
    }, [isLoading]);

    if (!visible && !isLoading) return null;

    return (
        <div className="fixed top-0 left-0 right-0 z-[9999] h-1 pointer-events-none">
            <div
                className="h-full bg-gradient-to-r from-primary-9 via-violet-500 to-indigo-500 shadow-[0_0_8px_rgba(147,51,234,0.6)] transition-all duration-300 ease-out"
                style={{ width: `${progress}%` }}
            />
        </div>
    );
};

export default TopProgressBar;
