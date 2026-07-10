import React, { useState, useRef, useEffect } from 'react';
import { cn } from '../../utils/cn';

const Tooltip = ({ content, children, position = 'top' }) => {
    const [visible, setVisible] = useState(false);
    const positions = {
        top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
        bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
        left: 'right-full top-1/2 -translate-y-1/2 mr-2',
        right: 'left-full top-1/2 -translate-y-1/2 ml-2',
    };

    return (
        <div
            className="relative inline-flex"
            onMouseEnter={() => setVisible(true)}
            onMouseLeave={() => setVisible(false)}
        >
            {children}
            {visible && content && (
                <div className={cn(
                    'pointer-events-none absolute z-50 whitespace-nowrap rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white shadow-lg',
                    positions[position]
                )}>
                    {content}
                    <div className={cn(
                        'absolute h-2 w-2 rotate-45 bg-slate-900',
                        position === 'top' && 'bottom-[-4px] left-1/2 -translate-x-1/2',
                        position === 'bottom' && 'top-[-4px] left-1/2 -translate-x-1/2',
                    )} />
                </div>
            )}
        </div>
    );
};

export default Tooltip;
