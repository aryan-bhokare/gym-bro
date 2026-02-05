// Local Storage helper functions for data persistence

const STORAGE_KEYS = {
    ACTIVE_PROGRAM: 'gymtrack_active_program',
    WORKOUTS: 'gymtrack_workouts',
    CUSTOM_EXERCISES: 'gymtrack_custom_exercises',
    PERSONAL_RECORDS: 'gymtrack_personal_records',
    BODY_METRICS: 'gymtrack_body_metrics',
    USER_PREFERENCES: 'gymtrack_preferences',
};

// Helper to safely access localStorage (works with SSR)
function getStorage() {
    if (typeof window !== 'undefined') {
        return window.localStorage;
    }
    return null;
}

// Generic get/set functions
export function getData(key) {
    const storage = getStorage();
    if (!storage) return null;

    try {
        const data = storage.getItem(key);
        return data ? JSON.parse(data) : null;
    } catch (e) {
        console.error('Error reading from localStorage:', e);
        return null;
    }
}

export function setData(key, value) {
    const storage = getStorage();
    if (!storage) return false;

    try {
        storage.setItem(key, JSON.stringify(value));
        return true;
    } catch (e) {
        console.error('Error writing to localStorage:', e);
        return false;
    }
}

// Active Program
export function getActiveProgram() {
    return getData(STORAGE_KEYS.ACTIVE_PROGRAM);
}

export function setActiveProgram(program) {
    return setData(STORAGE_KEYS.ACTIVE_PROGRAM, program);
}

// Workouts
export function getWorkouts() {
    return getData(STORAGE_KEYS.WORKOUTS) || [];
}

export function saveWorkout(workout) {
    const workouts = getWorkouts();
    workout.id = workout.id || `workout_${Date.now()}`;
    workout.createdAt = workout.createdAt || new Date().toISOString();
    workouts.unshift(workout); // Add to beginning
    return setData(STORAGE_KEYS.WORKOUTS, workouts);
}

export function updateWorkout(workoutId, updates) {
    const workouts = getWorkouts();
    const index = workouts.findIndex(w => w.id === workoutId);
    if (index !== -1) {
        workouts[index] = { ...workouts[index], ...updates };
        return setData(STORAGE_KEYS.WORKOUTS, workouts);
    }
    return false;
}

export function deleteWorkout(workoutId) {
    const workouts = getWorkouts();
    const filtered = workouts.filter(w => w.id !== workoutId);
    return setData(STORAGE_KEYS.WORKOUTS, filtered);
}

export function getWorkoutsByDate(date) {
    const workouts = getWorkouts();
    const targetDate = new Date(date).toDateString();
    return workouts.filter(w => new Date(w.date).toDateString() === targetDate);
}

export function getWorkoutsThisWeek() {
    const workouts = getWorkouts();
    const now = new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());
    startOfWeek.setHours(0, 0, 0, 0);

    return workouts.filter(w => new Date(w.date) >= startOfWeek);
}

// Personal Records
export function getPersonalRecords() {
    return getData(STORAGE_KEYS.PERSONAL_RECORDS) || {};
}

export function checkAndUpdatePR(exerciseId, weight, reps) {
    const prs = getPersonalRecords();
    const currentPR = prs[exerciseId];

    // Calculate estimated 1RM using Epley formula
    const estimated1RM = weight * (1 + reps / 30);

    if (!currentPR || estimated1RM > currentPR.estimated1RM) {
        prs[exerciseId] = {
            weight,
            reps,
            estimated1RM,
            date: new Date().toISOString()
        };
        setData(STORAGE_KEYS.PERSONAL_RECORDS, prs);
        return true; // New PR!
    }

    return false;
}

export function getPRForExercise(exerciseId) {
    const prs = getPersonalRecords();
    return prs[exerciseId] || null;
}

// Body Metrics
export function getBodyMetrics() {
    return getData(STORAGE_KEYS.BODY_METRICS) || [];
}

export function saveBodyMetric(metric) {
    const metrics = getBodyMetrics();
    metric.id = metric.id || `metric_${Date.now()}`;
    metric.date = metric.date || new Date().toISOString();
    metrics.unshift(metric);
    return setData(STORAGE_KEYS.BODY_METRICS, metrics);
}

export function getLatestBodyWeight() {
    const metrics = getBodyMetrics();
    const withWeight = metrics.find(m => m.weight);
    return withWeight?.weight || null;
}

// User Preferences
export function getPreferences() {
    return getData(STORAGE_KEYS.USER_PREFERENCES) || {
        weightUnit: 'kg',
        theme: 'dark',
        restTimerDefault: 90,
    };
}

export function updatePreferences(updates) {
    const prefs = getPreferences();
    return setData(STORAGE_KEYS.USER_PREFERENCES, { ...prefs, ...updates });
}

// Stats & Analytics
export function getStats() {
    const workouts = getWorkouts();
    const thisWeek = getWorkoutsThisWeek();
    const prs = getPersonalRecords();

    // Calculate total volume this week
    let weeklyVolume = 0;
    thisWeek.forEach(workout => {
        workout.exercises?.forEach(ex => {
            ex.sets?.forEach(set => {
                if (set.weight && set.reps) {
                    weeklyVolume += set.weight * set.reps;
                }
            });
        });
    });

    // Calculate streak
    let streak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let i = 0; i < 365; i++) {
        const checkDate = new Date(today);
        checkDate.setDate(today.getDate() - i);
        const hasWorkout = workouts.some(w =>
            new Date(w.date).toDateString() === checkDate.toDateString()
        );
        if (hasWorkout) {
            streak++;
        } else if (i > 0) {
            break;
        }
    }

    return {
        totalWorkouts: workouts.length,
        workoutsThisWeek: thisWeek.length,
        weeklyVolume: Math.round(weeklyVolume),
        streak,
        totalPRs: Object.keys(prs).length,
    };
}

// Get last workout for an exercise (for reference)
export function getLastWorkoutForExercise(exerciseId) {
    const workouts = getWorkouts();

    for (const workout of workouts) {
        const exercise = workout.exercises?.find(e => e.exerciseId === exerciseId);
        if (exercise) {
            return {
                date: workout.date,
                sets: exercise.sets,
            };
        }
    }

    return null;
}
