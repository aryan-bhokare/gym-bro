'use client';

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils'; // I need to create this util too, or just use clsx/tailwind-merge directly here if lazy, but best practice is utils.

const variants = {
    primary: 'bg-cyber-primary text-cyber-black shadow-neon-blue hover:shadow-[0_0_20px_rgba(0,212,255,0.7)] border-transparent',
    secondary: 'bg-cyber-secondary text-white shadow-neon-purple hover:shadow-[0_0_20px_rgba(124,58,237,0.7)] border-transparent',
    outline: 'bg-transparent border-2 border-cyber-primary text-cyber-primary hover:bg-cyber-primary/10 shadow-neon-blue',
    ghost: 'bg-transparent text-cyber-primary hover:bg-cyber-primary/10',
    danger: 'bg-cyber-danger text-white hover:shadow-[0_0_20px_rgba(239,68,68,0.7)] border-transparent',
};

const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-5 py-2.5 text-sm',
    lg: 'px-8 py-3 text-base font-bold tracking-wider',
    icon: 'p-2 aspect-square',
};

export default function Button({
    children,
    variant = 'primary',
    size = 'md',
    className,
    onClick,
    ...props
}) {
    return (
        <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={cn(
                'relative inline-flex items-center justify-center rounded-lg transition-colors duration-200 uppercase tracking-wide font-mono',
                variants[variant],
                sizes[size],
                className
            )}
            onClick={onClick}
            {...props}
        >
            {/* Scanline effect overlay optional */}
            <span className="relative z-10 flex items-center gap-2">
                {children}
            </span>
        </motion.button>
    );
}
