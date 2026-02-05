'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { exercises, MUSCLE_GROUPS, getExerciseById, getAllExercises, saveCustomExercise as saveLocalCustomExercise } from '@/data/exercises';
import { saveProgram, saveCustomExercise, getProgramById } from '@/lib/db';
import { motion, AnimatePresence } from 'framer-motion';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import { Plus, X, Search, Save, Dumbbell, Calendar, ChevronRight, AlertCircle, Info } from 'lucide-react';
import { useSearchParams } from 'next/navigation';

import { Suspense } from 'react';

function CreateProgramContent() {
    const searchParams = useSearchParams();
    const programId = searchParams.get('id');

    const [programName, setProgramName] = useState('');
    const [durationWeeks, setDurationWeeks] = useState(12);
    const [schedule, setSchedule] = useState([
        { day: 0, templateId: null, isRestDay: true, label: 'Rest', exercises: [] },
        { day: 1, templateId: null, isRestDay: false, label: '', exercises: [] },
        { day: 2, templateId: null, isRestDay: false, label: '', exercises: [] },
        { day: 3, templateId: null, isRestDay: false, label: '', exercises: [] },
        { day: 4, templateId: null, isRestDay: false, label: '', exercises: [] },
        { day: 5, templateId: null, isRestDay: false, label: '', exercises: [] },
        { day: 6, templateId: null, isRestDay: true, label: 'Rest', exercises: [] },
    ]);
    const [editingDay, setEditingDay] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(null);
    const [allExercises, setAllExercises] = useState([]);
    const [showAddCustom, setShowAddCustom] = useState(false);
    const [customExerciseName, setCustomExerciseName] = useState('');
    const [customExerciseMuscle, setCustomExerciseMuscle] = useState('chest');
    const [pendingDayIndex, setPendingDayIndex] = useState(null);

    useEffect(() => {
        // Load all exercises including custom ones
        setAllExercises(getAllExercises());

        // Load program if editing
        if (programId) {
            loadProgram(programId);
        }
    }, [programId]);

    async function loadProgram(id) {
        // Try DB first
        const { data, error } = await getProgramById(id);

        if (data) {
            setProgramName(data.name);
            setDurationWeeks(data.duration_weeks);
            setSchedule(data.schedule);
        } else {
            // Try local storage fallback
            const localPrograms = JSON.parse(localStorage.getItem('gymtrack_custom_programs') || '[]');
            const program = localPrograms.find(p => p.id === id);
            if (program) {
                setProgramName(program.name);
                setDurationWeeks(program.duration_weeks || program.durationWeeks);
                setSchedule(program.schedule);
            }
        }
    }

    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

    function toggleRestDay(dayIndex) {
        const updated = [...schedule];
        updated[dayIndex].isRestDay = !updated[dayIndex].isRestDay;
        if (updated[dayIndex].isRestDay) {
            updated[dayIndex].label = 'Rest';
            updated[dayIndex].exercises = [];
        } else {
            updated[dayIndex].label = '';
        }
        setSchedule(updated);
    }

    function updateDayLabel(dayIndex, label) {
        const updated = [...schedule];
        updated[dayIndex].label = label;
        setSchedule(updated);
    }

    function addExerciseToDay(dayIndex, exerciseId) {
        const updated = [...schedule];
        if (!updated[dayIndex].exercises.find(e => e.exerciseId === exerciseId)) {
            updated[dayIndex].exercises.push({
                exerciseId,
                targetSets: 3,
                targetReps: '8-12'
            });
            setSchedule(updated);
        }
        setSearchQuery('');
        setEditingDay(null);
    }

    async function handleAddCustomExercise() {
        if (!customExerciseName.trim()) return;

        // Save locally for immediate UI update
        const newExercise = saveLocalCustomExercise({
            name: customExerciseName.trim(),
            muscleGroups: [customExerciseMuscle],
            equipment: 'other'
        });

        // Try syncing to DB in background
        try {
            await saveCustomExercise({
                id: newExercise.id,
                name: newExercise.name,
                muscleGroups: newExercise.muscleGroups,
                equipment: newExercise.equipment
            });
        } catch (e) {
            console.error('Failed to sync custom exercise to DB', e);
        }

        // Refresh exercise list
        setAllExercises(getAllExercises());

        // Add to the pending day
        if (pendingDayIndex !== null) {
            addExerciseToDay(pendingDayIndex, newExercise.id);
        }

        // Reset modal state
        setShowAddCustom(false);
        setCustomExerciseName('');
        setCustomExerciseMuscle('chest');
        setPendingDayIndex(null);
    }

    function removeExerciseFromDay(dayIndex, exerciseId) {
        const updated = [...schedule];
        updated[dayIndex].exercises = updated[dayIndex].exercises.filter(e => e.exerciseId !== exerciseId);
        setSchedule(updated);
    }

    function updateExerciseSets(dayIndex, exerciseId, field, value) {
        const updated = [...schedule];
        const exercise = updated[dayIndex].exercises.find(e => e.exerciseId === exerciseId);
        if (exercise) {
            exercise[field] = value;
            setSchedule(updated);
        }
    }

    async function handleSaveProgram() {
        if (!programName.trim()) {
            setError('Please enter a program name');
            return;
        }

        const workoutDays = schedule.filter(s => !s.isRestDay);
        if (workoutDays.length === 0) {
            setError('Please add at least one workout day');
            return;
        }

        for (const day of workoutDays) {
            if (!day.label.trim()) {
                setError(`Please add a label for ${dayNames[day.day]}`);
                return;
            }
            if (day.exercises.length === 0) {
                setError(`Please add exercises to ${dayNames[day.day]}`);
                return;
            }
        }

        setSaving(true);
        setError(null);

        const program = {
            id: programId || `custom_${Date.now()}`,
            name: programName,
            duration_weeks: durationWeeks,
            days_per_week: schedule.filter(s => !s.isRestDay).length,
            schedule: schedule,
            startDate: new Date().toISOString(),
            currentWeek: 1,
            created_at: new Date().toISOString()
        };

        try {
            // Save to DB
            const { error: dbError } = await saveProgram(program);

            if (dbError) {
                console.error('DB Error:', dbError);
                // Fallback to local storage if DB fails? Or just error?
                // For now, let's just error to be explicit, or do both for resilience
                setError(`Failed to save to database: ${dbError.message}`);
                setSaving(false);
                return;
            }

            // Keep localStorage as Backup/Offline cache
            const existingPrograms = JSON.parse(localStorage.getItem('gymtrack_custom_programs') || '[]');
            existingPrograms.push(program);
            localStorage.setItem('gymtrack_custom_programs', JSON.stringify(existingPrograms));

            // Set as active program locally (for immediate feedback before refetch)
            localStorage.setItem('gymtrack_active_program', JSON.stringify(program));

            window.location.href = '/programs';
        } catch (err) {
            setError(err.message);
            setSaving(false);
        }
    }

    const filteredExercises = allExercises.filter(ex =>
        ex.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ex.muscleGroups.some(mg => mg.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    return (
        <motion.main
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="min-h-screen bg-background p-4 md:p-8 pb-32 max-w-4xl mx-auto"
        >
            <header className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tighter uppercase italic mb-2">
                        Create <span className="text-gradient">Program</span>
                    </h1>
                    <p className="text-muted-foreground font-mono text-sm">Design your custom training protocol</p>
                </div>
                <div className="flex gap-2">
                    <Button href="/programs" variant="ghost" size="sm">
                        Cancel
                    </Button>
                    <Button
                        onClick={handleSaveProgram}
                        variant="primary"
                        disabled={saving}
                        className="animate-pulse-slow"
                    >
                        {saving ? 'Saving...' : 'Save Program'}
                    </Button>
                </div>
            </header>

            {error && (
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-cyber-danger/10 border border-cyber-danger text-cyber-danger p-4 rounded-lg mb-8 flex items-center gap-3 animate-pulse"
                >
                    <AlertCircle className="w-5 h-5 flex-shrink-0" />
                    <p className="font-mono text-sm">{error}</p>
                </motion.div>
            )}

            {/* Program Details */}
            <Card className="mb-12 border-cyber-primary/30">
                <div className="flex items-center gap-2 mb-6 text-cyber-primary">
                    <Dumbbell className="w-5 h-5" />
                    <h3 className="text-lg font-bold uppercase tracking-wider">Protocol Configuration</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <label className="text-xs text-muted-foreground uppercase tracking-wider font-mono ml-1">
                            Program Designation
                        </label>
                        <input
                            type="text"
                            className="w-full bg-cyber-black border border-cyber-slate rounded p-3 text-sm focus:outline-none focus:border-cyber-primary transition-all font-mono placeholder:text-muted-foreground/50"
                            placeholder="e.g. HYPERTROPHY PROTOCOL V1"
                            value={programName}
                            onChange={(e) => setProgramName(e.target.value)}
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs text-muted-foreground uppercase tracking-wider font-mono ml-1">
                            Duration (Weeks)
                        </label>
                        <input
                            type="number"
                            className="w-full bg-cyber-black border border-cyber-slate rounded p-3 text-sm focus:outline-none focus:border-cyber-primary transition-all font-mono"
                            value={durationWeeks}
                            onChange={(e) => setDurationWeeks(parseInt(e.target.value) || 12)}
                            min="1"
                            max="52"
                        />
                    </div>
                </div>
            </Card>

            {/* Weekly Schedule */}
            <div className="space-y-6">
                <div className="flex items-center gap-2 mb-4 text-cyber-primary border-b border-cyber-slate pb-2">
                    <Calendar className="w-5 h-5" />
                    <h3 className="text-lg font-bold uppercase tracking-wider">Weekly Schedule</h3>
                </div>

                {schedule.map((day, dayIndex) => (
                    <Card
                        key={dayIndex}
                        className={`transition-all duration-300 ${day.isRestDay
                            ? 'opacity-60 border-cyber-slate/50 bg-cyber-gray/20'
                            : 'border-cyber-slate hover:border-cyber-primary/50'
                            }`}
                        noHover={day.isRestDay}
                    >
                        <div className="flex justify-between items-center mb-6">
                            <h4 className={`text-xl font-bold font-mono ${day.isRestDay ? 'text-muted-foreground' : 'text-foreground'}`}>
                                {dayNames[day.day]}
                            </h4>
                            <Button
                                variant={day.isRestDay ? 'outline' : 'ghost'}
                                size="sm"
                                onClick={() => toggleRestDay(dayIndex)}
                                className={day.isRestDay ? 'text-cyber-success border-cyber-success/30 hover:bg-cyber-success/10' : 'text-muted-foreground hover:text-cyber-danger'}
                            >
                                {day.isRestDay ? (
                                    <><Plus className="w-4 h-4 mr-2" /> Assign Workout</>
                                ) : (
                                    'Set as Rest Day'
                                )}
                            </Button>
                        </div>

                        {!day.isRestDay ? (
                            <div className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-xs text-muted-foreground uppercase tracking-wider font-mono ml-1">
                                        Session Focus
                                    </label>
                                    <input
                                        type="text"
                                        className="w-full bg-cyber-black/50 border border-cyber-slate rounded p-2 text-sm focus:outline-none focus:border-cyber-primary transition-all font-mono"
                                        placeholder="e.g. PUSH A, LEG DAY, UPPER BODY"
                                        value={day.label}
                                        onChange={(e) => updateDayLabel(dayIndex, e.target.value)}
                                    />
                                </div>

                                {/* Exercises List */}
                                <div className="space-y-3">
                                    {day.exercises.map((ex, exIndex) => {
                                        const exercise = getExerciseById(ex.exerciseId);
                                        return (
                                            <div
                                                key={exIndex}
                                                className="bg-cyber-black/30 border border-cyber-slate rounded-lg p-3 flex flex-col sm:flex-row sm:items-center gap-4 group hover:border-cyber-primary/30 transition-colors"
                                            >
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-2">
                                                        <span className="font-bold text-sm tracking-wide">{exercise?.name}</span>
                                                        {exercise?.isCustom && (
                                                            <span className="px-1.5 py-0.5 rounded text-[10px] bg-cyber-primary/20 text-cyber-primary font-mono uppercase border border-cyber-primary/30">
                                                                Custom
                                                            </span>
                                                        )}
                                                    </div>
                                                    <div className="text-xs text-muted-foreground capitalize mt-1">
                                                        {exercise?.muscleGroups?.join(', ')}
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-2">
                                                    <div className="flex items-center bg-cyber-black rounded px-2 py-1 border border-cyber-slate">
                                                        <input
                                                            type="number"
                                                            className="w-12 bg-transparent text-center text-sm focus:outline-none font-mono"
                                                            value={ex.targetSets}
                                                            onChange={(e) => updateExerciseSets(dayIndex, ex.exerciseId, 'targetSets', parseInt(e.target.value))}
                                                            min="1"
                                                        />
                                                        <span className="text-xs text-muted-foreground px-1">SETS</span>
                                                    </div>
                                                    <span className="text-muted-foreground">×</span>
                                                    <div className="flex items-center bg-cyber-black rounded px-2 py-1 border border-cyber-slate">
                                                        <input
                                                            type="text"
                                                            className="w-16 bg-transparent text-center text-sm focus:outline-none font-mono"
                                                            value={ex.targetReps}
                                                            onChange={(e) => updateExerciseSets(dayIndex, ex.exerciseId, 'targetReps', e.target.value)}
                                                            placeholder="8-12"
                                                        />
                                                        <span className="text-xs text-muted-foreground px-1">REPS</span>
                                                    </div>

                                                    <button
                                                        className="w-8 h-8 flex items-center justify-center rounded text-muted-foreground hover:text-cyber-danger hover:bg-cyber-danger/10 transition-colors ml-2"
                                                        onClick={() => removeExerciseFromDay(dayIndex, ex.exerciseId)}
                                                    >
                                                        <X className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>

                                {/* Add Exercise UI */}
                                {editingDay === dayIndex ? (
                                    <div className="bg-cyber-gray/30 border border-cyber-primary/30 rounded-lg p-4 animate-fadeIn">
                                        <div className="relative mb-4">
                                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                            <input
                                                type="text"
                                                className="w-full bg-cyber-black border border-cyber-primary/50 rounded pl-10 pr-4 py-2 text-sm focus:outline-none focus:shadow-neon-blue transition-all"
                                                placeholder="Search database..."
                                                value={searchQuery}
                                                onChange={(e) => setSearchQuery(e.target.value)}
                                                autoFocus
                                            />
                                        </div>

                                        <div className="max-h-60 overflow-y-auto space-y-1 pr-2 custom-scrollbar">
                                            {filteredExercises.slice(0, 10).map(ex => (
                                                <button
                                                    key={ex.id}
                                                    className="w-full text-left p-2 rounded hover:bg-cyber-primary/10 hover:text-cyber-primary flex justify-between items-center group transition-colors"
                                                    onClick={() => addExerciseToDay(dayIndex, ex.id)}
                                                >
                                                    <span className="text-sm font-medium">{ex.name}</span>
                                                    <div className="flex items-center gap-2">
                                                        {ex.isCustom && <span className="text-[10px] opacity-50 uppercase">Custom</span>}
                                                        <Plus className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                                                    </div>
                                                </button>
                                            ))}

                                            {searchQuery.length > 0 && (
                                                <button
                                                    className="w-full text-left p-3 rounded border border-dashed border-cyber-primary/30 text-cyber-primary hover:bg-cyber-primary/10 flex items-center gap-2 mt-2 transition-colors"
                                                    onClick={() => {
                                                        setCustomExerciseName(searchQuery);
                                                        setPendingDayIndex(dayIndex);
                                                        setShowAddCustom(true);
                                                    }}
                                                >
                                                    <Plus className="w-4 h-4" />
                                                    <span className="text-sm font-bold">Create "{searchQuery}"</span>
                                                </button>
                                            )}
                                        </div>

                                        <div className="mt-4 pt-2 border-t border-cyber-slate flex justify-end">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => {
                                                    setEditingDay(null);
                                                    setSearchQuery('');
                                                }}
                                            >
                                                Done Adding
                                            </Button>
                                        </div>
                                    </div>
                                ) : (
                                    <Button
                                        variant="outline"
                                        className="w-full border-dashed border-cyber-slate hover:border-cyber-primary/50 hover:bg-cyber-primary/5 text-muted-foreground hover:text-cyber-primary py-6"
                                        onClick={() => setEditingDay(dayIndex)}
                                    >
                                        <Plus className="w-5 h-5 mr-2" /> Add Exercise Sequence
                                    </Button>
                                )}
                            </div>
                        ) : (
                            <div className="flex items-center justify-center py-8 text-muted-foreground/50 border-2 border-dashed border-cyber-slate/30 rounded-lg">
                                <span className="font-mono text-sm tracking-widest uppercase">Rest & Recovery Protocol</span>
                            </div>
                        )}
                    </Card>
                ))}
            </div>

            {/* Custom Exercise Modal */}
            <AnimatePresence>
                {showAddCustom && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="w-full max-w-md"
                        >
                            <Card className="border-cyber-primary/50 shadow-neon-blue">
                                <div className="flex justify-between items-center mb-6">
                                    <h3 className="text-xl font-bold uppercase tracking-wider text-gradient">New Exercise Node</h3>
                                    <button
                                        className="text-muted-foreground hover:text-foreground"
                                        onClick={() => setShowAddCustom(false)}
                                    >
                                        <X className="w-5 h-5" />
                                    </button>
                                </div>

                                <div className="space-y-4 mb-8">
                                    <div className="space-y-2">
                                        <label className="text-xs text-muted-foreground uppercase tracking-wider font-mono ml-1">
                                            Exercise Name
                                        </label>
                                        <input
                                            type="text"
                                            className="w-full bg-cyber-black border border-cyber-slate rounded p-2 text-sm focus:outline-none focus:border-cyber-primary font-mono"
                                            placeholder="e.g. Cable Lateral Raise"
                                            value={customExerciseName}
                                            onChange={(e) => setCustomExerciseName(e.target.value)}
                                            autoFocus
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs text-muted-foreground uppercase tracking-wider font-mono ml-1">
                                            Target Muscle
                                        </label>
                                        <select
                                            className="w-full bg-cyber-black border border-cyber-slate rounded p-2 text-sm focus:outline-none focus:border-cyber-primary font-mono capitalize"
                                            value={customExerciseMuscle}
                                            onChange={(e) => setCustomExerciseMuscle(e.target.value)}
                                        >
                                            {Object.values(MUSCLE_GROUPS).map(mg => (
                                                <option key={mg} value={mg}>{mg}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div className="flex gap-3 justify-end">
                                    <Button
                                        variant="ghost"
                                        onClick={() => setShowAddCustom(false)}
                                    >
                                        Cancel
                                    </Button>
                                    <Button
                                        variant="primary"
                                        onClick={handleAddCustomExercise}
                                        disabled={!customExerciseName.trim()}
                                    >
                                        Initialize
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

export default function CreateProgramPage() {
    return (
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center p-8"><span className="animate-pulse font-mono text-muted-foreground">Initializing Protocol...</span></div>}>
            <CreateProgramContent />
        </Suspense>
    );
}
