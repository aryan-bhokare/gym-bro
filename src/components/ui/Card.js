'use client';

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

export default function Card({ children, className, hover = false, ...props }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={hover ? { y: -5, boxShadow: '0 0 25px rgba(0, 212, 255, 0.2)' } : {}}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className={cn(
                'glass-panel rounded-xl p-6 relative overflow-hidden',
                className
            )}
            {...props}
        >
            {/* Decorative cyber corner element */}
            <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-cyber-primary/70 rounded-tr-lg" />
            <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-cyber-primary/70 rounded-bl-lg" />

            {children}
        </motion.div>
    );
}
