'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getWorkouts, getPersonalRecords, getStats } from '@/lib/storage';
import { getExerciseById, MUSCLE_GROUPS } from '@/data/exercises';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import { cn } from '@/lib/utils';
import { TrendingUp, Trophy, Activity, Calendar, X } from 'lucide-react';

export default function AnalyticsPage() {
    const [stats, setStats] = useState(null);
    const [prs, setPrs] = useState({});
    const [workouts, setWorkouts] = useState([]);
    const [selectedExercise, setSelectedExercise] = useState(null);

    useEffect(() => {
        const statsData = getStats();
        const prsData = getPersonalRecords();
        const workoutsData = getWorkouts();

        setStats(statsData);
        setPrs(prsData);
        setWorkouts(workoutsData);
    }, []);

    // Calculate muscle group distribution
    function getMuscleDistribution() {
        const distribution = {};
        Object.values(MUSCLE_GROUPS).forEach(mg => {
            distribution[mg] = 0;
        });

        workouts.forEach(workout => {
            workout.exercises?.forEach(ex => {
                const exercise = getExerciseById(ex.exerciseId);
                if (exercise) {
                    const setsCount = ex.sets?.length || 0;
                    exercise.muscleGroups.forEach(mg => {
                        distribution[mg] = (distribution[mg] || 0) + setsCount;
                    });
                }
            });
        });

        return Object.entries(distribution)
            .map(([muscle, sets]) => ({ muscle, sets }))
            .filter(item => item.sets > 0)
            .sort((a, b) => b.sets - a.sets);
    }

    // Get weekly volume data
    function getWeeklyVolume() {
        const weeks = [];
        const now = new Date();

        for (let i = 3; i >= 0; i--) {
            const weekStart = new Date(now);
            weekStart.setDate(now.getDate() - now.getDay() - (i * 7));
            weekStart.setHours(0, 0, 0, 0);

            const weekEnd = new Date(weekStart);
            weekEnd.setDate(weekStart.getDate() + 6);
            weekEnd.setHours(23, 59, 59, 999);

            let volume = 0;
            let workoutCount = 0;

            workouts.forEach(workout => {
                const workoutDate = new Date(workout.date);
                if (workoutDate >= weekStart && workoutDate <= weekEnd) {
                    workoutCount++;
                    workout.exercises?.forEach(ex => {
                        ex.sets?.forEach(set => {
                            if (set.weight && set.reps) {
                                volume += set.weight * set.reps;
                            }
                        });
                    });
                }
            });

            weeks.push({
                label: `Week ${4 - i}`,
                volume,
                workouts: workoutCount
            });
        }

        return weeks;
    }

    // Get exercise progress data
    function getExerciseProgress(exerciseId) {
        const sessions = [];

        workouts.forEach(workout => {
            const exercise = workout.exercises?.find(ex => ex.exerciseId === exerciseId);
            if (exercise && exercise.sets?.length > 0) {
                // Get best set (highest weight)
                const bestSet = exercise.sets.reduce((best, set) => {
                    if (!best || (set.weight > best.weight)) return set;
                    return best;
                }, null);

                if (bestSet) {
                    sessions.push({
                        date: workout.date,
                        weight: bestSet.weight,
                        reps: bestSet.reps,
                        volume: exercise.sets.reduce((sum, s) => sum + (s.weight * s.reps), 0)
                    });
                }
            }
        });

        return sessions.reverse().slice(-10); // Last 10 sessions
    }

    const muscleDistribution = getMuscleDistribution();
    const weeklyVolume = getWeeklyVolume();
    const maxVolume = Math.max(...weeklyVolume.map(w => w.volume), 1);
    const prsList = Object.entries(prs).map(([exerciseId, data]) => ({
        exerciseId,
        exercise: getExerciseById(exerciseId),
        ...data
    })).sort((a, b) => new Date(b.date) - new Date(a.date));

    return (
        <motion.main
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="min-h-screen bg-background p-4 md:p-8 pb-24 max-w-4xl mx-auto"
        >
            <header className="mb-8">
                <h1 className="text-3xl font-bold tracking-tighter uppercase italic mb-2">
                    Performance <span className="text-gradient">Analytics</span>
                </h1>
                <p className="text-muted-foreground font-mono text-sm">System metrics and progress tracking</p>
            </header>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                <Card className="flex flex-col items-center justify-center p-6 border-cyber-primary/30 bg-cyber-primary/5">
                    <Activity className="w-8 h-8 text-cyber-primary mb-2" />
                    <div className="text-3xl font-bold font-mono tracking-tighter">{stats?.totalWorkouts || 0}</div>
                    <div className="text-xs text-muted-foreground uppercase tracking-widest mt-1">Total Missions</div>
                </Card>
                <Card className="flex flex-col items-center justify-center p-6 border-cyber-secondary/30 bg-cyber-secondary/5">
                    <TrendingUp className="w-8 h-8 text-cyber-secondary mb-2" />
                    <div className="text-3xl font-bold font-mono tracking-tighter">{stats?.streak || 0}</div>
                    <div className="text-xs text-muted-foreground uppercase tracking-widest mt-1">Day Streak</div>
                </Card>
                <Card className="flex flex-col items-center justify-center p-6 border-cyber-accent/30 bg-cyber-accent/5">
                    <Trophy className="w-8 h-8 text-cyber-accent mb-2" />
                    <div className="text-3xl font-bold font-mono tracking-tighter">{stats?.totalPRs || 0}</div>
                    <div className="text-xs text-muted-foreground uppercase tracking-widest mt-1">Records Set</div>
                </Card>
            </div>

            {/* Weekly Volume Chart */}
            <Card className="mb-8 overflow-hidden">
                <h3 className="text-lg font-bold mb-6 uppercase flex items-center gap-2">
                    <span className="w-1 h-4 bg-cyber-primary rounded-sm"></span>
                    Volume Load Sequence
                </h3>
                <div className="flex gap-4 h-40 items-end px-4 mb-2">
                    {weeklyVolume.map((week, index) => (
                        <div key={index} className="flex-1 flex flex-col items-center group relative">
                            {/* Bar */}
                            <div
                                className="w-full bg-cyber-primary/20 rounded-t-sm relative transition-all duration-500 group-hover:bg-cyber-primary/40"
                                style={{ height: `${(week.volume / maxVolume) * 100}%`, minHeight: '4px' }}
                            >
                                <div className="absolute inset-x-0 bottom-0 top-0 bg-gradient-to-t from-cyber-primary/20 to-transparent" />
                                <div className="absolute top-0 inset-x-0 h-0.5 bg-cyber-primary shadow-[0_0_10px_#00d4ff]" />

                                {week.volume > 0 && (
                                    <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] font-mono text-cyber-primary opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                                        {(week.volume / 1000).toFixed(1)}k
                                    </span>
                                )}
                            </div>

                            <div className="text-[10px] text-muted-foreground mt-2 font-mono">{week.label}</div>
                            <div className="text-[9px] text-cyber-slate font-mono">{week.workouts} sess</div>
                        </div>
                    ))}
                </div>
            </Card>

            {/* Muscle Distribution */}
            <Card className="mb-8">
                <h3 className="text-lg font-bold mb-6 uppercase flex items-center gap-2">
                    <span className="w-1 h-4 bg-cyber-secondary rounded-sm"></span>
                    Muscle Activation Map
                </h3>
                {muscleDistribution.length === 0 ? (
                    <p className="text-muted-foreground text-sm font-mono text-center py-8">No data available yet</p>
                ) : (
                    <div className="space-y-4">
                        {muscleDistribution.slice(0, 6).map((item, index) => {
                            const maxSets = muscleDistribution[0].sets;
                            const percentage = (item.sets / maxSets) * 100;

                            return (
                                <div key={item.muscle}>
                                    <div className="flex justify-between mb-1 text-xs uppercase tracking-wide">
                                        <span className="font-bold">{item.muscle}</span>
                                        <span className="font-mono text-cyber-secondary">{item.sets} sets</span>
                                    </div>
                                    <div className="h-2 bg-cyber-dark rounded-full overflow-hidden border border-cyber-slate/30">
                                        <motion.div
                                            initial={{ width: 0 }}
                                            animate={{ width: `${percentage}%` }}
                                            transition={{ duration: 1, ease: "easeOut" }}
                                            className="h-full bg-cyber-secondary relative"
                                        >
                                            <div className="absolute right-0 top-0 bottom-0 w-1 bg-white/50" />
                                        </motion.div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </Card>

            {/* Personal Records */}
            <Card>
                <h3 className="text-lg font-bold mb-6 uppercase flex items-center gap-2">
                    <span className="w-1 h-4 bg-cyber-accent rounded-sm"></span>
                    Record Breakers
                </h3>
                {prsList.length === 0 ? (
                    <p className="text-muted-foreground text-sm font-mono text-center py-8">No PRs recorded yet. Keep pushing.</p>
                ) : (
                    <div className="divide-y divide-cyber-slate/20">
                        {prsList.slice(0, 10).map((pr, index) => (
                            <div
                                key={pr.exerciseId}
                                className="flex items-center justify-between py-3 cursor-pointer hover:bg-cyber-dark/30 -mx-2 px-2 rounded transition-colors group"
                                onClick={() => setSelectedExercise(pr.exerciseId)}
                            >
                                <div>
                                    <div className="font-bold text-sm group-hover:text-cyber-accent transition-colors">{pr.exercise?.name || pr.exerciseId}</div>
                                    <div className="text-[10px] text-muted-foreground font-mono">
                                        {new Date(pr.date).toLocaleDateString()}
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="inline-block px-1.5 py-0.5 bg-cyber-accent/10 text-cyber-accent rounded text-[9px] font-bold uppercase mb-1 border border-cyber-accent/30">
                                        NEW PR
                                    </div>
                                    <div className="font-mono font-bold text-sm">
                                        {pr.weight}<span className="text-xs text-muted-foreground">kg</span> × {pr.reps}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </Card>

            {/* Exercise Progress Modal */}
            <AnimatePresence>
                {selectedExercise && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm" onClick={() => setSelectedExercise(null)}>
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.95, opacity: 0 }}
                            className="w-full max-w-md"
                        >
                            <Card className="flex flex-col p-0 overflow-hidden" onClick={e => e.stopPropagation()}>
                                <div className="p-4 border-b border-cyber-slate bg-cyber-dark/50 flex justify-between items-center">
                                    <h3 className="font-bold text-lg uppercase">{getExerciseById(selectedExercise)?.name || 'Exercise'} Analysis</h3>
                                    <Button variant="ghost" size="icon" onClick={() => setSelectedExercise(null)}>
                                        <X className="w-5 h-5" />
                                    </Button>
                                </div>

                                <div className="p-6 overflow-y-auto max-h-[70vh]">
                                    {(() => {
                                        const progress = getExerciseProgress(selectedExercise);
                                        const pr = prs[selectedExercise];

                                        if (progress.length === 0) {
                                            return <p className="text-muted-foreground text-center">No sufficient data for analysis.</p>;
                                        }

                                        const maxWeight = Math.max(...progress.map(p => p.weight));

                                        return (
                                            <>
                                                {/* PR Info */}
                                                {pr && (
                                                    <div className="bg-cyber-accent/5 border border-cyber-accent/30 rounded p-4 mb-6 relative overflow-hidden">
                                                        <div className="absolute top-0 right-0 p-2 opacity-10">
                                                            <Trophy className="w-12 h-12" />
                                                        </div>
                                                        <div className="flex items-center gap-3">
                                                            <div className="p-2 bg-cyber-accent/20 rounded-full text-cyber-accent">
                                                                <Trophy className="w-4 h-4" />
                                                            </div>
                                                            <div>
                                                                <div className="text-[10px] text-cyber-accent font-bold uppercase tracking-widest">Current Record</div>
                                                                <div className="font-mono text-xl font-bold">{pr.weight}kg × {pr.reps}</div>
                                                                <p className="text-muted-foreground text-[10px] uppercase">
                                                                    Est. 1RM: {Math.round(pr.estimated1RM)} kg
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}

                                                {/* Progress Chart */}
                                                <h4 className="text-sm font-bold uppercase mb-4 text-muted-foreground">Weight Progression</h4>
                                                <div className="flex gap-1 h-32 items-end mb-8 bg-cyber-black/30 p-2 rounded border border-cyber-slate/20">
                                                    {progress.map((session, index) => (
                                                        <div
                                                            key={index}
                                                            className="flex-1 flex flex-col items-center group"
                                                        >
                                                            <div
                                                                className={cn(
                                                                    "w-full rounded-t-sm relative transition-all min-h-[4px]",
                                                                    session.weight === maxWeight ? "bg-cyber-accent shadow-[0_0_10px_rgba(245,158,11,0.5)]" : "bg-cyber-primary/40 hover:bg-cyber-primary"
                                                                )}
                                                                style={{ height: `${(session.weight / maxWeight) * 100}%` }}
                                                            ></div>
                                                            <div className="text-[9px] text-muted-foreground mt-1 font-mono">{session.weight}</div>
                                                        </div>
                                                    ))}
                                                </div>

                                                {/* Session List */}
                                                <h4 className="text-sm font-bold uppercase mb-2 text-muted-foreground">Recent Log</h4>
                                                <div className="space-y-2">
                                                    {progress.slice(-5).reverse().map((session, index) => (
                                                        <div key={index} className="flex justify-between items-center text-sm p-2 bg-cyber-dark/30 rounded border border-transparent hover:border-cyber-slate/50 transition-colors">
                                                            <span className="text-muted-foreground font-mono text-xs">{new Date(session.date).toLocaleDateString()}</span>
                                                            <span className="font-bold font-mono">{session.weight}kg × {session.reps}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </>
                                        );
                                    })()}
                                </div>
                            </Card>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </motion.main>
    );
}
