'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getActiveProgram, saveWorkout as saveLocalWorkout, checkAndUpdatePR, getLastWorkoutForExercise } from '@/lib/storage';
import { saveWorkout } from '@/lib/db';
import { getTemplateById, getExerciseById, exercises, workoutTemplates } from '@/data/exercises';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import { cn } from '@/lib/utils';
import { Play, Check, Plus, X, Timer, Trophy, dumbbell, Search, Trash2 } from 'lucide-react';

export default function WorkoutPage() {
    const [activeWorkout, setActiveWorkout] = useState(null);
    const [workoutExercises, setWorkoutExercises] = useState([]);
    const [startTime, setStartTime] = useState(null);
    const [showAddExercise, setShowAddExercise] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [newPRs, setNewPRs] = useState([]);
    const [restTimer, setRestTimer] = useState(null);
    const [todaySchedule, setTodaySchedule] = useState(null);
    const [customPrograms, setCustomPrograms] = useState([]);

    useEffect(() => {
        loadTodaysWorkout();
    }, []);

    function loadTodaysWorkout() {
        // Check if there's a scheduled workout for today
        const program = getActiveProgram();
        const custom = JSON.parse(localStorage.getItem('gymtrack_custom_programs') || '[]');
        setCustomPrograms(custom);

        if (program) {
            const today = new Date().getDay();
            const schedule = program.schedule?.find(s => s.day === today);

            if (schedule && !schedule.isRestDay) {
                // Check if it's a custom program (has exercises directly) or built-in (has templateId)
                if (schedule.exercises && schedule.exercises.length > 0) {
                    setTodaySchedule({
                        ...schedule,
                        exercises: schedule.exercises.map(ex => ({
                            ...ex,
                            exercise: getExerciseById(ex.exerciseId)
                        }))
                    });
                } else if (schedule.templateId) {
                    const template = getTemplateById(schedule.templateId);
                    if (template) {
                        setTodaySchedule({
                            ...schedule,
                            name: template.name,
                            exercises: template.exercises.map(ex => ({
                                ...ex,
                                exercise: getExerciseById(ex.exerciseId)
                            }))
                        });
                    }
                }
            }
        }
    }

    function startWorkout(template = null, isCustom = false) {
        let workoutData;

        if (template) {
            if (isCustom) {
                // Custom program - exercises are already formatted
                workoutData = {
                    id: `workout_${Date.now()}`,
                    date: new Date().toISOString(),
                    templateName: template.label || template.name || 'Custom Workout',
                    exercises: template.exercises.map(ex => ({
                        exerciseId: ex.exerciseId,
                        exercise: ex.exercise || getExerciseById(ex.exerciseId),
                        targetSets: ex.targetSets,
                        targetReps: ex.targetReps,
                        sets: [],
                        lastWorkout: getLastWorkoutForExercise(ex.exerciseId)
                    }))
                };
            } else {
                // Built-in template
                workoutData = {
                    id: `workout_${Date.now()}`,
                    date: new Date().toISOString(),
                    templateId: template?.id || null,
                    templateName: template?.name || 'Custom Workout',
                    exercises: template.exercises.map(ex => ({
                        exerciseId: ex.exerciseId,
                        exercise: getExerciseById(ex.exerciseId),
                        targetSets: ex.targetSets,
                        targetReps: ex.targetReps,
                        sets: [],
                        lastWorkout: getLastWorkoutForExercise(ex.exerciseId)
                    }))
                };
            }
        } else {
            workoutData = {
                id: `workout_${Date.now()}`,
                date: new Date().toISOString(),
                templateName: 'Custom Workout',
                exercises: []
            };
        }

        setActiveWorkout(workoutData);
        setWorkoutExercises(workoutData.exercises);
        setStartTime(Date.now());
        setNewPRs([]);
    }

    function addExercise(exerciseId) {
        const exercise = getExerciseById(exerciseId);
        if (!exercise) return;

        const newExercise = {
            exerciseId,
            exercise,
            targetSets: 3,
            targetReps: '8-12',
            sets: [],
            lastWorkout: getLastWorkoutForExercise(exerciseId)
        };

        setWorkoutExercises([...workoutExercises, newExercise]);
        setShowAddExercise(false);
        setSearchQuery('');
    }

    function addSet(exerciseIndex) {
        const updated = [...workoutExercises];
        const lastSet = updated[exerciseIndex].sets[updated[exerciseIndex].sets.length - 1];

        updated[exerciseIndex].sets.push({
            id: Date.now(),
            weight: lastSet?.weight || '',
            reps: lastSet?.reps || '',
            completed: false
        });

        setWorkoutExercises(updated);
    }

    function updateSet(exerciseIndex, setIndex, field, value) {
        const updated = [...workoutExercises];
        updated[exerciseIndex].sets[setIndex][field] = value;
        setWorkoutExercises(updated);
    }

    function completeSet(exerciseIndex, setIndex) {
        const updated = [...workoutExercises];
        const set = updated[exerciseIndex].sets[setIndex];
        set.completed = !set.completed;

        // Check for PR when completing a set
        if (set.completed && set.weight && set.reps) {
            const exerciseId = updated[exerciseIndex].exerciseId;
            const isPR = checkAndUpdatePR(exerciseId, parseFloat(set.weight), parseInt(set.reps));
            if (isPR) {
                setNewPRs([...newPRs, { exerciseId, weight: set.weight, reps: set.reps }]);
            }
        }

        setWorkoutExercises(updated);

        // Start rest timer
        if (set.completed) {
            setRestTimer(90);
        }
    }

    function removeExercise(exerciseIndex) {
        const updated = workoutExercises.filter((_, i) => i !== exerciseIndex);
        setWorkoutExercises(updated);
    }

    async function finishWorkout() {
        if (!activeWorkout) return;

        const duration = Math.round((Date.now() - startTime) / 60000); // minutes

        const completedWorkout = {
            ...activeWorkout,
            exercises: workoutExercises.map(ex => ({
                exerciseId: ex.exerciseId,
                sets: ex.sets.filter(s => s.completed).map(s => ({
                    weight: parseFloat(s.weight),
                    reps: parseInt(s.reps)
                }))
            })).filter(ex => ex.sets.length > 0),
            duration,
            completedAt: new Date().toISOString()
        };

        // Save to DB
        try {
            await saveWorkout(completedWorkout);
        } catch (e) {
            console.error('Failed to save workout to DB', e);
            alert('Failed to save to cloud. Saving locally only.');
        }

        // Save locally
        saveLocalWorkout(completedWorkout);

        // Reset state
        setActiveWorkout(null);
        setWorkoutExercises([]);
        setStartTime(null);

        // Redirect to home
        window.location.href = '/';
    }

    // Rest timer countdown
    useEffect(() => {
        if (restTimer === null || restTimer <= 0) return;

        const interval = setInterval(() => {
            setRestTimer(prev => prev - 1);
        }, 1000);

        return () => clearInterval(interval);
    }, [restTimer]);

    const filteredExercises = exercises.filter(ex =>
        ex.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ex.muscleGroups.some(mg => mg.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    // Not started yet
    if (!activeWorkout) {
        return (
            <motion.main
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="min-h-screen bg-background p-4 md:p-8 pb-24 max-w-4xl mx-auto"
            >
                <header className="mb-8">
                    <h1 className="text-3xl font-bold tracking-tighter uppercase italic mb-2">
                        Start <span className="text-gradient">Session</span>
                    </h1>
                    <p className="text-muted-foreground font-mono text-sm">Select initialization sequence</p>
                </header>

                {/* Today's Scheduled Workout */}
                {todaySchedule && (
                    <Card className="mb-8 border-cyber-primary p-6 relative overflow-hidden" hover>
                        <div className="absolute top-0 right-0 w-24 h-24 bg-cyber-primary/10 blur-2xl rounded-full -translate-y-1/2 translate-x-1/2" />

                        <div className="flex items-center gap-2 mb-4">
                            <span className="bg-cyber-primary/20 text-cyber-primary text-xs font-bold px-2 py-1 rounded">TODAY'S MISSION</span>
                        </div>
                        <h3 className="text-2xl font-bold mb-2 uppercase">{todaySchedule.label || todaySchedule.name}</h3>
                        <p className="text-muted-foreground mb-6 font-mono text-sm">
                            {todaySchedule.exercises?.length || 0} exercises queued
                        </p>

                        {/* Preview exercises */}
                        <div className="space-y-2 mb-6">
                            {todaySchedule.exercises?.slice(0, 4).map((ex, idx) => (
                                <div key={idx} className="flex justify-between items-center p-2 rounded bg-cyber-dark border border-cyber-slate">
                                    <span className="font-medium text-sm">{ex.exercise?.name || ex.exerciseId}</span>
                                    <span className="text-xs text-cyber-secondary font-mono">{ex.targetSets}×{ex.targetReps}</span>
                                </div>
                            ))}
                            {todaySchedule.exercises?.length > 4 && (
                                <p className="text-xs text-center text-muted-foreground">
                                    +{todaySchedule.exercises.length - 4} additional protocols...
                                </p>
                            )}
                        </div>

                        <Button
                            variant="primary"
                            size="lg"
                            className="w-full"
                            onClick={() => startWorkout(todaySchedule, true)}
                        >
                            INITIATE <Play className="w-4 h-4 ml-2 fill-current" />
                        </Button>
                    </Card>
                )}

                {/* Built-in Templates */}
                <h3 className="text-lg font-bold mb-4 uppercase tracking-wide flex items-center gap-2">
                    <span className="w-1 h-4 bg-cyber-secondary rounded-sm"></span>
                    Standard Protocols
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {workoutTemplates.map(template => (
                        <Card
                            key={template.id}
                            className="cursor-pointer hover:border-cyber-secondary/50 group"
                            onClick={() => startWorkout(template, false)}
                        >
                            <h4 className="font-bold text-lg mb-1 group-hover:text-cyber-secondary transition-colors">{template.name}</h4>
                            <p className="text-muted-foreground text-xs mb-3">
                                {template.exercises.length} exercises
                            </p>
                            <div className="flex flex-wrap gap-2">
                                {template.muscleGroups.slice(0, 3).map(mg => (
                                    <span key={mg} className="text-[10px] bg-cyber-slate/50 px-2 py-1 rounded border border-cyber-slate text-muted-foreground uppercase">{mg}</span>
                                ))}
                            </div>
                        </Card>
                    ))}
                </div>

                <Button
                    variant="outline"
                    size="lg"
                    className="w-full mt-8 border-dashed"
                    onClick={() => startWorkout()}
                >
                    <Plus className="w-4 h-4 mr-2" /> Start Empty Session
                </Button>
            </motion.main>
        );
    }

    // Active workout
    return (
        <motion.main
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="min-h-screen bg-background p-4 md:p-8 pb-24 max-w-4xl mx-auto"
        >
            {/* Header */}
            <header className="sticky top-0 bg-background/95 backdrop-blur z-40 py-4 border-b border-cyber-slate mb-6">
                <div className="flex justify-between items-center">
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
                            <span className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">RECORDING</span>
                        </div>
                        <h1 className="text-xl font-bold uppercase">{activeWorkout.templateName}</h1>
                        <p className="text-cyber-primary font-mono text-xl">
                            {startTime && <TimerDisplay startTime={startTime} />}
                        </p>
                    </div>
                    <Button variant="success" onClick={finishWorkout}>
                        FINISH <Check className="w-4 h-4 ml-2" />
                    </Button>
                </div>
            </header>

            {/* Rest Timer */}
            <AnimatePresence>
                {restTimer > 0 && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mb-6"
                    >
                        <Card className="bg-cyber-primary/5 border-cyber-primary flex flex-col items-center py-4">
                            <div className="flex items-center gap-2 text-cyber-primary mb-1">
                                <Timer className="w-4 h-4" />
                                <span className="text-xs font-bold uppercase">Rest Interval</span>
                            </div>
                            <div className="text-4xl font-mono font-bold text-cyber-primary mb-3">
                                {Math.floor(restTimer / 60)}:{String(restTimer % 60).padStart(2, '0')}
                            </div>
                            <Button size="sm" variant="secondary" onClick={() => setRestTimer(0)}>
                                Skip Rest
                            </Button>
                        </Card>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* New PR Notification */}
            <AnimatePresence>
                {newPRs.length > 0 && (
                    <motion.div
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="mb-6 p-4 rounded-lg bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border border-yellow-500/50 flex items-center gap-4 shadow-neon-blue"
                    >
                        <div className="text-4xl">🏆</div>
                        <div>
                            <h4 className="font-bold text-amber-500 uppercase tracking-wide">New Personal Record!</h4>
                            <p className="text-amber-200/80 text-sm">
                                {getExerciseById(newPRs[newPRs.length - 1].exerciseId)?.name}: {newPRs[newPRs.length - 1].weight}kg × {newPRs[newPRs.length - 1].reps}
                            </p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Exercises */}
            <div className="space-y-6">
                {workoutExercises.map((ex, exIndex) => (
                    <Card key={exIndex} className="p-0 overflow-hidden">
                        <div className="p-4 bg-cyber-dark border-b border-cyber-slate flex justify-between items-start">
                            <div>
                                <h3 className="font-bold text-lg">{ex.exercise?.name}</h3>
                                <p className="text-xs text-muted-foreground font-mono mt-1">
                                    Target: <span className="text-cyber-secondary">{ex.targetSets}×{ex.targetReps}</span>
                                    {ex.lastWorkout && <span className="ml-2 border-l border-cyber-slate pl-2">Last: {ex.lastWorkout.sets[0]?.weight}kg</span>}
                                </p>
                            </div>
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => removeExercise(exIndex)}
                                className="text-muted-foreground hover:text-red-500"
                            >
                                <X className="w-4 h-4" />
                            </Button>
                        </div>

                        {/* Sets Table Header */}
                        <div className="grid grid-cols-[40px_1fr_1fr_40px] gap-2 px-4 py-2 bg-cyber-black/30 text-[10px] font-mono text-muted-foreground uppercase tracking-wider">
                            <span className="text-center">Set</span>
                            <span>Weight (kg)</span>
                            <span>Reps</span>
                            <span className="text-center">Done</span>
                        </div>

                        {/* Sets */}
                        <div className="p-4 space-y-3">
                            {ex.sets.map((set, setIndex) => (
                                <div key={set.id} className="grid grid-cols-[40px_1fr_1fr_40px] gap-2 items-center">
                                    <span className="text-center font-mono text-muted-foreground text-sm">
                                        {setIndex + 1}
                                    </span>
                                    <input
                                        type="number"
                                        className="bg-cyber-black border border-cyber-slate rounded px-3 py-2 text-sm focus:border-cyber-primary focus:outline-none transition-colors"
                                        placeholder="0"
                                        value={set.weight}
                                        onChange={(e) => updateSet(exIndex, setIndex, 'weight', e.target.value)}
                                    />
                                    <input
                                        type="number"
                                        className="bg-cyber-black border border-cyber-slate rounded px-3 py-2 text-sm focus:border-cyber-primary focus:outline-none transition-colors"
                                        placeholder="0"
                                        value={set.reps}
                                        onChange={(e) => updateSet(exIndex, setIndex, 'reps', e.target.value)}
                                    />
                                    <button
                                        className={cn(
                                            "w-10 h-10 rounded-full flex items-center justify-center transition-all shadow-md",
                                            set.completed
                                                ? "bg-cyber-success text-black shadow-neon-blue scale-110"
                                                : "bg-cyber-slate text-muted-foreground hover:bg-cyber-gray"
                                        )}
                                        onClick={() => completeSet(exIndex, setIndex)}
                                    >
                                        {set.completed ? <Check className="w-5 h-5" /> : <div className="w-3 h-3 rounded-full border-2 border-current opacity-50" />}
                                    </button>
                                </div>
                            ))}

                            <Button
                                variant="outline"
                                size="sm"
                                className="w-full mt-2 border-dashed text-muted-foreground hover:text-foreground"
                                onClick={() => addSet(exIndex)}
                            >
                                <Plus className="w-3 h-3 mr-1" /> Add Set
                            </Button>
                        </div>
                    </Card>
                ))}
            </div>

            {/* Add Exercise Button */}
            <Button
                variant="secondary"
                size="lg"
                className="w-full mt-8"
                onClick={() => setShowAddExercise(true)}
            >
                <Plus className="w-5 h-5 mr-2" /> Add Exercise
            </Button>

            {/* Add Exercise Modal */}
            {showAddExercise && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm" onClick={() => setShowAddExercise(false)}>
                    <Card className="w-full max-w-md max-h-[80vh] flex flex-col p-0 overflow-hidden" onClick={e => e.stopPropagation()}>
                        <div className="p-4 border-b border-cyber-slate flex justify-between items-center bg-cyber-dark/50">
                            <h3 className="font-bold uppercase">Add Exercise</h3>
                            <Button variant="ghost" size="icon" onClick={() => setShowAddExercise(false)}>
                                <X className="w-4 h-4" />
                            </Button>
                        </div>

                        <div className="p-4">
                            <div className="relative mb-4">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                <input
                                    type="text"
                                    className="w-full bg-cyber-black border border-cyber-slate rounded-lg pl-10 pr-4 py-3 focus:border-cyber-primary focus:ring-1 focus:ring-cyber-primary focus:outline-none transition-all"
                                    placeholder="Search exercises..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    autoFocus
                                />
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto p-4 pt-0 space-y-2">
                            {filteredExercises.slice(0, 20).map(ex => (
                                <div
                                    key={ex.id}
                                    className="group p-3 rounded bg-cyber-dark/30 hover:bg-cyber-primary/10 border border-transparent hover:border-cyber-primary transition-all cursor-pointer flex justify-between items-center"
                                    onClick={() => addExercise(ex.id)}
                                >
                                    <div>
                                        <div className="font-medium group-hover:text-cyber-primary transition-colors">{ex.name}</div>
                                        <div className="text-xs text-muted-foreground flex gap-1 mt-1">
                                            {ex.muscleGroups.map(mg => <span key={mg} className="bg-cyber-black px-1 rounded">{mg}</span>)}
                                        </div>
                                    </div>
                                    <Plus className="w-4 h-4 text-muted-foreground group-hover:text-cyber-primary opacity-0 group-hover:opacity-100 transition-opacity" />
                                </div>
                            ))}
                        </div>
                    </Card>
                </div>
            )}
        </motion.main>
    );
}

function TimerDisplay({ startTime }) {
    const [elapsed, setElapsed] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setElapsed(Math.floor((Date.now() - startTime) / 1000));
        }, 1000);
        return () => clearInterval(interval);
    }, [startTime]);

    const mins = Math.floor(elapsed / 60);
    const secs = elapsed % 60;
    return <>{mins}:{String(secs).padStart(2, '0')}</>;
}
