'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getWorkouts } from '@/lib/storage';
import { getExerciseById } from '@/data/exercises';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import { cn } from '@/lib/utils';
import { Calendar, List, X, ChevronLeft, ChevronRight, Check } from 'lucide-react';

export default function HistoryPage() {
    const [workouts, setWorkouts] = useState([]);
    const [selectedWorkout, setSelectedWorkout] = useState(null);
    const [viewMode, setViewMode] = useState('list'); // 'list' or 'calendar'
    const [currentMonth, setCurrentMonth] = useState(new Date());

    useEffect(() => {
        const data = getWorkouts();
        setWorkouts(data);
    }, []);

    function formatDate(dateStr) {
        const date = new Date(dateStr);
        return date.toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric'
        });
    }

    function formatDuration(minutes) {
        if (!minutes) return '—';
        if (minutes < 60) return `${minutes}m`;
        return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
    }

    function getTotalVolume(workout) {
        let volume = 0;
        workout.exercises?.forEach(ex => {
            ex.sets?.forEach(set => {
                if (set.weight && set.reps) {
                    volume += set.weight * set.reps;
                }
            });
        });
        return volume;
    }

    function getTotalSets(workout) {
        let sets = 0;
        workout.exercises?.forEach(ex => {
            sets += ex.sets?.length || 0;
        });
        return sets;
    }

    // Calendar helpers
    function getDaysInMonth(date) {
        const year = date.getFullYear();
        const month = date.getMonth();
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const days = [];

        // Add empty slots for days before the first
        for (let i = 0; i < firstDay.getDay(); i++) {
            days.push(null);
        }

        // Add all days of the month
        for (let d = 1; d <= lastDay.getDate(); d++) {
            days.push(new Date(year, month, d));
        }

        return days;
    }

    function getWorkoutsForDay(date) {
        if (!date) return [];
        const dateStr = date.toDateString();
        return workouts.filter(w => new Date(w.date).toDateString() === dateStr);
    }

    const calendarDays = getDaysInMonth(currentMonth);
    const monthName = currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

    return (
        <motion.main
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="min-h-screen bg-background p-4 md:p-8 pb-24 max-w-4xl mx-auto"
        >
            <header className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold tracking-tighter uppercase italic mb-2">
                        Mission <span className="text-gradient">History</span>
                    </h1>
                    <p className="text-muted-foreground font-mono text-sm">{workouts.length} sessions logged</p>
                </div>
                <div className="flex bg-cyber-dark rounded-lg p-1 border border-cyber-slate">
                    <button
                        onClick={() => setViewMode('list')}
                        className={cn(
                            "p-2 rounded transition-all",
                            viewMode === 'list' ? "bg-cyber-primary text-black shadow-neon-blue" : "text-muted-foreground hover:text-foreground"
                        )}
                    >
                        <List className="w-4 h-4" />
                    </button>
                    <button
                        onClick={() => setViewMode('calendar')}
                        className={cn(
                            "p-2 rounded transition-all",
                            viewMode === 'calendar' ? "bg-cyber-primary text-black shadow-neon-blue" : "text-muted-foreground hover:text-foreground"
                        )}
                    >
                        <Calendar className="w-4 h-4" />
                    </button>
                </div>
            </header>

            {workouts.length === 0 && (
                <Card className="text-center py-12 flex flex-col items-center">
                    <div className="text-4xl mb-4">🏋️</div>
                    <h3 className="text-xl font-bold mb-2">No missions yet</h3>
                    <p className="text-muted-foreground mb-6">Complete your first session to initiate data logging.</p>
                    <Button variant="primary" onClick={() => window.location.href = '/workout'}>
                        Start Session
                    </Button>
                </Card>
            )}

            {/* List View */}
            {viewMode === 'list' && workouts.length > 0 && (
                <div className="space-y-4">
                    {workouts.map(workout => (
                        <Card
                            key={workout.id}
                            className="cursor-pointer hover:border-cyber-primary/50 group"
                            onClick={() => setSelectedWorkout(workout)}
                        >
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h4 className="font-bold text-lg group-hover:text-cyber-primary transition-colors">{workout.templateName || 'Custom Workout'}</h4>
                                    <p className="text-muted-foreground text-xs font-mono mt-1">
                                        {formatDate(workout.date)}
                                    </p>
                                </div>
                                <div className="text-right">
                                    <p className="font-mono text-cyber-secondary font-bold">{formatDuration(workout.duration)}</p>
                                    <p className="text-muted-foreground text-xs">
                                        {getTotalSets(workout)} sets
                                    </p>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-cyber-slate/50">
                                <div>
                                    <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-mono">Exercises</p>
                                    <p className="font-bold text-lg">{workout.exercises?.length || 0}</p>
                                </div>
                                <div>
                                    <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-mono">Total Volume</p>
                                    <p className="font-bold text-lg text-cyber-primary">{getTotalVolume(workout).toLocaleString()} kg</p>
                                </div>
                            </div>
                        </Card>
                    ))}
                </div>
            )}

            {/* Calendar View */}
            {viewMode === 'calendar' && (
                <Card className="p-6">
                    <div className="flex justify-between items-center mb-6">
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setCurrentMonth(new Date(currentMonth.setMonth(currentMonth.getMonth() - 1)))}
                        >
                            <ChevronLeft className="w-5 h-5" />
                        </Button>
                        <h3 className="font-bold text-xl uppercase tracking-widest">{monthName}</h3>
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setCurrentMonth(new Date(currentMonth.setMonth(currentMonth.getMonth() + 1)))}
                        >
                            <ChevronRight className="w-5 h-5" />
                        </Button>
                    </div>

                    {/* Day headers */}
                    <div className="grid grid-cols-7 gap-1 mb-2">
                        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                            <div key={day} className="text-center text-[10px] text-muted-foreground uppercase tracking-wider font-mono">
                                {day}
                            </div>
                        ))}
                    </div>

                    {/* Calendar grid */}
                    <div className="grid grid-cols-7 gap-1 border border-cyber-slate/30 bg-cyber-black/50 p-1 rounded-lg">
                        {calendarDays.map((date, index) => {
                            const dayWorkouts = getWorkoutsForDay(date);
                            const isToday = date?.toDateString() === new Date().toDateString();

                            return (
                                <div
                                    key={index}
                                    className={cn(
                                        "min-h-[60px] p-1 rounded-md transition-all relative border",
                                        !date && "opacity-0 pointer-events-none border-none",
                                        date && "bg-cyber-dark/30 hover:bg-cyber-dark border-transparent",
                                        isToday && "border-cyber-primary/50 bg-cyber-primary/5",
                                        dayWorkouts.length > 0 ? "cursor-pointer hover:border-cyber-primary shadow-[0_0_10px_rgba(0,212,255,0.1)]" : "cursor-default"
                                    )}
                                    onClick={() => dayWorkouts.length > 0 && setSelectedWorkout(dayWorkouts[0])}
                                >
                                    {date && (
                                        <>
                                            <div className={cn(
                                                "text-xs font-mono",
                                                isToday ? "text-cyber-primary font-bold" : "text-muted-foreground"
                                            )}>
                                                {date.getDate()}
                                            </div>
                                            {dayWorkouts.length > 0 && (
                                                <div className="absolute bottom-1 right-1">
                                                    <div className="w-2 h-2 rounded-full bg-cyber-secondary shadow-[0_0_5px_rgba(124,58,237,0.8)]" />
                                                </div>
                                            )}
                                        </>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </Card>
            )}

            {/* Workout Detail Modal */}
            <AnimatePresence>
                {selectedWorkout && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm" onClick={() => setSelectedWorkout(null)}>
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.95, opacity: 0 }}
                            className="w-full max-w-md"
                        >
                            <Card className="max-h-[80vh] flex flex-col p-0 overflow-hidden" onClick={e => e.stopPropagation()}>
                                <div className="p-4 border-b border-cyber-slate bg-cyber-dark/50 flex justify-between items-center">
                                    <div>
                                        <h3 className="font-bold text-lg uppercase">{selectedWorkout.templateName || 'Workout'}</h3>
                                        <p className="text-muted-foreground text-xs font-mono mt-1">
                                            {formatDate(selectedWorkout.date)} • {formatDuration(selectedWorkout.duration)}
                                        </p>
                                    </div>
                                    <Button variant="ghost" size="icon" onClick={() => setSelectedWorkout(null)}>
                                        <X className="w-5 h-5" />
                                    </Button>
                                </div>

                                <div className="p-4 overflow-y-auto">
                                    {/* Stats */}
                                    <div className="grid grid-cols-3 gap-2 mb-6">
                                        <div className="bg-cyber-dark/50 p-3 rounded border border-cyber-slate text-center">
                                            <div className="text-2xl font-bold font-mono">{selectedWorkout.exercises?.length}</div>
                                            <div className="text-[10px] text-muted-foreground uppercase tracking-widest">Exercises</div>
                                        </div>
                                        <div className="bg-cyber-dark/50 p-3 rounded border border-cyber-slate text-center">
                                            <div className="text-2xl font-bold font-mono">{getTotalSets(selectedWorkout)}</div>
                                            <div className="text-[10px] text-muted-foreground uppercase tracking-widest">Sets</div>
                                        </div>
                                        <div className="bg-cyber-dark/50 p-3 rounded border border-cyber-slate text-center">
                                            <div className="text-xl font-bold font-mono text-cyber-primary">{(getTotalVolume(selectedWorkout) / 1000).toFixed(1)}k</div>
                                            <div className="text-[10px] text-muted-foreground uppercase tracking-widest">Vol (kg)</div>
                                        </div>
                                    </div>

                                    {/* Exercises */}
                                    <div className="space-y-4">
                                        {selectedWorkout.exercises?.map((ex, index) => {
                                            const exercise = getExerciseById(ex.exerciseId);
                                            return (
                                                <div key={index} className="bg-cyber-dark/20 rounded p-3 border border-cyber-slate/30">
                                                    <h4 className="font-bold mb-2 text-sm text-cyber-secondary">{exercise?.name || ex.exerciseId}</h4>
                                                    <div className="flex flex-wrap gap-2">
                                                        {ex.sets?.map((set, setIndex) => (
                                                            <span key={setIndex} className="text-xs bg-cyber-black border border-cyber-slate px-2 py-1 rounded font-mono text-muted-foreground">
                                                                {set.weight}kg × {set.reps}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            </Card>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </motion.main>
    );
}
