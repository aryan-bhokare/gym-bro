'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getActiveProgram, setActiveProgram } from '@/lib/storage';
import { getPrograms, deleteProgram } from '@/lib/db';
import { trainingPrograms, getProgramById, getExerciseById } from '@/data/exercises';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import { Play, Plus, Trash2, Calendar, Check, Info, Edit } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function ProgramsPage() {
    const [activeProgram, setActiveProgramState] = useState(null);
    const [customPrograms, setCustomPrograms] = useState([]);
    const [showConfirm, setShowConfirm] = useState(null);

    useEffect(() => {
        const program = getActiveProgram();
        setActiveProgramState(program);
        loadPrograms();
    }, []);

    async function loadPrograms() {
        const { data, error } = await getPrograms();
        if (data) {
            setCustomPrograms(data);
        } else {
            // Fallback
            const custom = JSON.parse(localStorage.getItem('gymtrack_custom_programs') || '[]');
            setCustomPrograms(custom);
        }
    }

    function selectProgram(program, isCustom = false) {
        if (activeProgram) {
            setShowConfirm({ program, isCustom });
        } else {
            activateProgram(program, isCustom);
        }
    }

    function activateProgram(program, isCustom = false) {
        let programToActivate;

        if (isCustom) {
            programToActivate = {
                ...program,
                currentWeek: 1
            };
        } else {
            const builtInProgram = getProgramById(program.id || program);
            programToActivate = {
                ...builtInProgram,
                startDate: new Date().toISOString(),
                currentWeek: 1
            };
        }

        setActiveProgram(programToActivate);
        setActiveProgramState(programToActivate);
        setShowConfirm(null);
    }

    async function handleDeleteProgram(programId) {
        if (!confirm('Are you sure you want to delete this program?')) return;

        // Try DB delete
        await deleteProgram(programId);

        // Update local state
        const updated = customPrograms.filter(p => p.id !== programId);
        setCustomPrograms(updated);

        // Update localStorage backup
        localStorage.setItem('gymtrack_custom_programs', JSON.stringify(updated));

        // If this was the active program, clear it
        if (activeProgram?.id === programId) {
            localStorage.removeItem('gymtrack_active_program');
            setActiveProgramState(null);
        }
    }

    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    return (
        <motion.main
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="min-h-screen bg-background p-4 md:p-8 pb-24 max-w-4xl mx-auto"
        >
            <header className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold tracking-tighter uppercase italic mb-2">
                        Training <span className="text-gradient">Programs</span>
                    </h1>
                    <p className="text-muted-foreground font-mono text-sm">Select your training protocol</p>
                </div>
                <Button variant="primary" size="sm" onClick={() => window.location.href = '/programs/create'}>
                    <Plus className="w-4 h-4 mr-2" /> CREATE
                </Button>
            </header>

            {/* Current Program */}
            {activeProgram && (
                <Card className="mb-8 border-cyber-primary relative overflow-hidden" hover>
                    <div className="absolute top-0 right-0 w-32 h-32 bg-cyber-primary/10 blur-3xl rounded-full -translate-y-1/2 translate-x-1/2" />

                    <div className="flex items-center gap-2 mb-4">
                        <span className="bg-cyber-primary/20 text-cyber-primary text-xs font-bold px-2 py-1 rounded flex items-center gap-1">
                            <div className="w-2 h-2 rounded-full bg-cyber-primary animate-pulse" />
                            ACTIVE PROTOCOL
                        </span>
                        <h3 className="text-xl font-bold uppercase">{activeProgram.name}</h3>
                    </div>

                    <p className="text-muted-foreground mb-6 text-sm">
                        {activeProgram.description || `${activeProgram.days_per_week || activeProgram.daysPerWeek || 0} days per week schedule`}
                    </p>

                    {/* Weekly Schedule Preview */}
                    <div className="grid grid-cols-7 gap-1 mb-6">
                        {activeProgram.schedule?.map((day, index) => (
                            <div
                                key={index}
                                className={cn(
                                    "flex flex-col items-center justify-center p-2 rounded text-xs border border-transparent transition-all",
                                    day.isRestDay ? "opacity-50" : "bg-cyber-dark/50 border-cyber-slate"
                                )}
                            >
                                <div className="font-mono text-muted-foreground mb-1">{dayNames[day.day]}</div>
                                <div className="text-lg mb-1">{day.isRestDay ? '😴' : '💪'}</div>
                                <div className="text-[10px] text-center w-full truncate text-cyber-secondary font-mono">
                                    {day.label}
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="flex justify-between items-center border-t border-cyber-slate pt-4">
                        <div className="flex flex-col sm:flex-row gap-4">
                            <p className="text-muted-foreground text-xs font-mono">
                                <span className="text-cyber-slate mr-2">STARTED:</span>
                                {activeProgram.startDate ? new Date(activeProgram.startDate).toLocaleDateString() : 'Today'}
                            </p>
                            <p className="text-muted-foreground text-xs font-mono">
                                <span className="text-cyber-slate mr-2">PROGRESS:</span>
                                Week {activeProgram.currentWeek || 1} / {activeProgram.duration_weeks || activeProgram.durationWeeks || 12}
                            </p>
                        </div>
                        <span className="text-xs bg-cyber-slate px-2 py-1 rounded text-muted-foreground font-mono">
                            {activeProgram.days_per_week || activeProgram.daysPerWeek} DAYS/WEEK
                        </span>
                    </div>
                </Card>
            )}

            {/* Custom Programs */}
            {customPrograms.length > 0 && (
                <>
                    <h3 className="text-lg font-bold mb-4 uppercase tracking-wide flex items-center gap-2">
                        <span className="w-1 h-4 bg-cyber-accent rounded-sm"></span>
                        Custom Protocols
                    </h3>
                    <div className="grid gap-4 mb-8">
                        {customPrograms.map(program => (
                            <Card
                                key={program.id}
                                className={cn(
                                    "transition-all",
                                    activeProgram?.id === program.id ? "border-cyber-primary/50" : "hover:border-cyber-slate"
                                )}
                            >
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <h4 className="text-lg font-bold">{program.name}</h4>
                                        <p className="text-muted-foreground text-xs font-mono mt-1">
                                            {program.days_per_week} days/week • {program.duration_weeks} weeks
                                        </p>
                                    </div>
                                    <div className="flex gap-2">
                                        {activeProgram?.id !== program.id && (
                                            <Button
                                                variant="primary"
                                                size="sm"
                                                onClick={() => selectProgram(program, true)}
                                            >
                                                ACTIVATE
                                            </Button>
                                        )}
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => window.location.href = `/programs/create?id=${program.id}`}
                                        >
                                            <Edit className="w-4 h-4" />
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            className="text-cyber-danger hover:bg-cyber-danger/10"
                                            onClick={() => handleDeleteProgram(program.id)}
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </Button>
                                    </div>
                                </div>

                                {/* Show exercises for each day */}
                                <div className="flex flex-wrap gap-2">
                                    {program.schedule?.filter(d => !d.isRestDay).map((day, index) => (
                                        <span key={index} className="text-[10px] px-2 py-1 rounded bg-cyber-dark border border-cyber-slate text-muted-foreground">
                                            {dayNames[day.day]}: {day.label}
                                        </span>
                                    ))}
                                </div>

                                {activeProgram?.id === program.id && (
                                    <p className="text-cyber-primary text-xs mt-4 flex items-center gap-2">
                                        <Check className="w-3 h-3" /> CURRENTLY ACTIVE
                                    </p>
                                )}
                            </Card>
                        ))}
                    </div>
                </>
            )}

            {/* Built-in Programs */}
            <h3 className="text-lg font-bold mb-4 uppercase tracking-wide flex items-center gap-2">
                <span className="w-1 h-4 bg-cyber-secondary rounded-sm"></span>
                {customPrograms.length > 0 ? 'Standard Protocols' : 'Available Protocols'}
            </h3>

            <div className="grid gap-4">
                {trainingPrograms.map(program => (
                    <Card
                        key={program.id}
                        className={cn(
                            "cursor-pointer group hover:border-cyber-secondary/50 transition-all",
                            activeProgram?.id === program.id && "grayscale opacity-70"
                        )}
                        onClick={() => selectProgram(program)}
                    >
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <h3 className="text-lg font-bold group-hover:text-cyber-secondary transition-colors">{program.name}</h3>
                                <p className="text-muted-foreground text-sm mt-1 max-w-lg">
                                    {program.description}
                                </p>
                            </div>
                            <span className="text-xs font-mono bg-cyber-slate px-2 py-1 rounded">
                                {program.daysPerWeek} DAYS
                            </span>
                        </div>

                        {/* Schedule Preview */}
                        <div className="flex flex-wrap gap-1">
                            {program.schedule.map((day, index) => (
                                <div
                                    key={index}
                                    className={cn(
                                        "text-[10px] px-2 py-1 rounded border border-transparent",
                                        day.isRestDay ? "text-muted-foreground/50" : "bg-cyber-dark border-cyber-slate text-foreground"
                                    )}
                                >
                                    {dayNames[day.day]}: {day.label}
                                </div>
                            ))}
                        </div>

                        {activeProgram?.id === program.id && (
                            <p className="text-cyber-primary text-xs mt-4 flex items-center gap-2">
                                <Check className="w-3 h-3" /> CURRENTLY ACTIVE
                            </p>
                        )}
                    </Card>
                ))}
            </div>

            {/* Confirmation Modal */}
            <AnimatePresence>
                {showConfirm && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm" onClick={() => setShowConfirm(null)}>
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.95, opacity: 0 }}
                        >
                            <Card className="w-full max-w-sm" onClick={e => e.stopPropagation()}>
                                <h3 className="text-xl font-bold uppercase mb-4 text-cyber-warning flex items-center gap-2">
                                    <Info className="w-5 h-5" /> Switch Protocol?
                                </h3>

                                <div className="mb-6 space-y-4">
                                    <p className="text-sm">
                                        Following: <span className="font-bold text-foreground">{activeProgram?.name}</span>
                                    </p>
                                    <div className="p-3 bg-cyber-warning/10 border border-cyber-warning/20 rounded text-cyber-warning text-xs">
                                        WARNING: Switching will reset progress. New protocol <span className="font-bold">{showConfirm.program.name || showConfirm.program}</span> will initialize at Week 1.
                                    </div>
                                </div>

                                <div className="flex gap-3 justify-end">
                                    <Button
                                        variant="ghost"
                                        onClick={() => setShowConfirm(null)}
                                    >
                                        CANCEL
                                    </Button>
                                    <Button
                                        variant="primary"
                                        onClick={() => activateProgram(showConfirm.program, showConfirm.isCustom)}
                                    >
                                        CONFIRM SWITCH
                                    </Button>
                                </div>
                            </Card>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </motion.main>
    );
}
