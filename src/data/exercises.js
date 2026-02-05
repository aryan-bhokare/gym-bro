// Exercise Library - Pre-built exercises organized by muscle group

export const MUSCLE_GROUPS = {
    CHEST: 'chest',
    BACK: 'back',
    SHOULDERS: 'shoulders',
    BICEPS: 'biceps',
    TRICEPS: 'triceps',
    LEGS: 'legs',
    CORE: 'core',
    CARDIO: 'cardio'
};

export const EQUIPMENT = {
    BARBELL: 'barbell',
    DUMBBELL: 'dumbbell',
    CABLE: 'cable',
    MACHINE: 'machine',
    BODYWEIGHT: 'bodyweight',
    KETTLEBELL: 'kettlebell'
};

export const exercises = [
    // CHEST
    { id: 'bench-press', name: 'Bench Press', muscleGroups: [MUSCLE_GROUPS.CHEST, MUSCLE_GROUPS.TRICEPS], equipment: EQUIPMENT.BARBELL },
    { id: 'incline-bench-press', name: 'Incline Bench Press', muscleGroups: [MUSCLE_GROUPS.CHEST], equipment: EQUIPMENT.BARBELL },
    { id: 'decline-bench-press', name: 'Decline Bench Press', muscleGroups: [MUSCLE_GROUPS.CHEST], equipment: EQUIPMENT.BARBELL },
    { id: 'dumbbell-press', name: 'Dumbbell Press', muscleGroups: [MUSCLE_GROUPS.CHEST], equipment: EQUIPMENT.DUMBBELL },
    { id: 'incline-dumbbell-press', name: 'Incline Dumbbell Press', muscleGroups: [MUSCLE_GROUPS.CHEST], equipment: EQUIPMENT.DUMBBELL },
    { id: 'chest-fly', name: 'Chest Fly', muscleGroups: [MUSCLE_GROUPS.CHEST], equipment: EQUIPMENT.DUMBBELL },
    { id: 'cable-fly', name: 'Cable Fly', muscleGroups: [MUSCLE_GROUPS.CHEST], equipment: EQUIPMENT.CABLE },
    { id: 'push-ups', name: 'Push Ups', muscleGroups: [MUSCLE_GROUPS.CHEST, MUSCLE_GROUPS.TRICEPS], equipment: EQUIPMENT.BODYWEIGHT },
    { id: 'dips', name: 'Dips', muscleGroups: [MUSCLE_GROUPS.CHEST, MUSCLE_GROUPS.TRICEPS], equipment: EQUIPMENT.BODYWEIGHT },
    { id: 'pec-deck', name: 'Pec Deck', muscleGroups: [MUSCLE_GROUPS.CHEST], equipment: EQUIPMENT.MACHINE },

    // BACK
    { id: 'deadlift', name: 'Deadlift', muscleGroups: [MUSCLE_GROUPS.BACK, MUSCLE_GROUPS.LEGS], equipment: EQUIPMENT.BARBELL },
    { id: 'barbell-row', name: 'Barbell Row', muscleGroups: [MUSCLE_GROUPS.BACK, MUSCLE_GROUPS.BICEPS], equipment: EQUIPMENT.BARBELL },
    { id: 'dumbbell-row', name: 'Dumbbell Row', muscleGroups: [MUSCLE_GROUPS.BACK], equipment: EQUIPMENT.DUMBBELL },
    { id: 'lat-pulldown', name: 'Lat Pulldown', muscleGroups: [MUSCLE_GROUPS.BACK, MUSCLE_GROUPS.BICEPS], equipment: EQUIPMENT.CABLE },
    { id: 'pull-ups', name: 'Pull Ups', muscleGroups: [MUSCLE_GROUPS.BACK, MUSCLE_GROUPS.BICEPS], equipment: EQUIPMENT.BODYWEIGHT },
    { id: 'chin-ups', name: 'Chin Ups', muscleGroups: [MUSCLE_GROUPS.BACK, MUSCLE_GROUPS.BICEPS], equipment: EQUIPMENT.BODYWEIGHT },
    { id: 'seated-row', name: 'Seated Cable Row', muscleGroups: [MUSCLE_GROUPS.BACK], equipment: EQUIPMENT.CABLE },
    { id: 't-bar-row', name: 'T-Bar Row', muscleGroups: [MUSCLE_GROUPS.BACK], equipment: EQUIPMENT.BARBELL },
    { id: 'face-pulls', name: 'Face Pulls', muscleGroups: [MUSCLE_GROUPS.BACK, MUSCLE_GROUPS.SHOULDERS], equipment: EQUIPMENT.CABLE },
    { id: 'shrugs', name: 'Shrugs', muscleGroups: [MUSCLE_GROUPS.BACK], equipment: EQUIPMENT.DUMBBELL },

    // SHOULDERS
    { id: 'overhead-press', name: 'Overhead Press', muscleGroups: [MUSCLE_GROUPS.SHOULDERS, MUSCLE_GROUPS.TRICEPS], equipment: EQUIPMENT.BARBELL },
    { id: 'dumbbell-shoulder-press', name: 'Dumbbell Shoulder Press', muscleGroups: [MUSCLE_GROUPS.SHOULDERS], equipment: EQUIPMENT.DUMBBELL },
    { id: 'arnold-press', name: 'Arnold Press', muscleGroups: [MUSCLE_GROUPS.SHOULDERS], equipment: EQUIPMENT.DUMBBELL },
    { id: 'lateral-raise', name: 'Lateral Raise', muscleGroups: [MUSCLE_GROUPS.SHOULDERS], equipment: EQUIPMENT.DUMBBELL },
    { id: 'front-raise', name: 'Front Raise', muscleGroups: [MUSCLE_GROUPS.SHOULDERS], equipment: EQUIPMENT.DUMBBELL },
    { id: 'rear-delt-fly', name: 'Rear Delt Fly', muscleGroups: [MUSCLE_GROUPS.SHOULDERS, MUSCLE_GROUPS.BACK], equipment: EQUIPMENT.DUMBBELL },
    { id: 'upright-row', name: 'Upright Row', muscleGroups: [MUSCLE_GROUPS.SHOULDERS], equipment: EQUIPMENT.BARBELL },

    // BICEPS
    { id: 'barbell-curl', name: 'Barbell Curl', muscleGroups: [MUSCLE_GROUPS.BICEPS], equipment: EQUIPMENT.BARBELL },
    { id: 'dumbbell-curl', name: 'Dumbbell Curl', muscleGroups: [MUSCLE_GROUPS.BICEPS], equipment: EQUIPMENT.DUMBBELL },
    { id: 'hammer-curl', name: 'Hammer Curl', muscleGroups: [MUSCLE_GROUPS.BICEPS], equipment: EQUIPMENT.DUMBBELL },
    { id: 'preacher-curl', name: 'Preacher Curl', muscleGroups: [MUSCLE_GROUPS.BICEPS], equipment: EQUIPMENT.BARBELL },
    { id: 'incline-curl', name: 'Incline Dumbbell Curl', muscleGroups: [MUSCLE_GROUPS.BICEPS], equipment: EQUIPMENT.DUMBBELL },
    { id: 'cable-curl', name: 'Cable Curl', muscleGroups: [MUSCLE_GROUPS.BICEPS], equipment: EQUIPMENT.CABLE },
    { id: 'concentration-curl', name: 'Concentration Curl', muscleGroups: [MUSCLE_GROUPS.BICEPS], equipment: EQUIPMENT.DUMBBELL },

    // TRICEPS
    { id: 'close-grip-bench', name: 'Close Grip Bench Press', muscleGroups: [MUSCLE_GROUPS.TRICEPS, MUSCLE_GROUPS.CHEST], equipment: EQUIPMENT.BARBELL },
    { id: 'tricep-pushdown', name: 'Tricep Pushdown', muscleGroups: [MUSCLE_GROUPS.TRICEPS], equipment: EQUIPMENT.CABLE },
    { id: 'skull-crushers', name: 'Skull Crushers', muscleGroups: [MUSCLE_GROUPS.TRICEPS], equipment: EQUIPMENT.BARBELL },
    { id: 'overhead-tricep-ext', name: 'Overhead Tricep Extension', muscleGroups: [MUSCLE_GROUPS.TRICEPS], equipment: EQUIPMENT.DUMBBELL },
    { id: 'tricep-dips', name: 'Tricep Dips', muscleGroups: [MUSCLE_GROUPS.TRICEPS], equipment: EQUIPMENT.BODYWEIGHT },
    { id: 'kickbacks', name: 'Tricep Kickbacks', muscleGroups: [MUSCLE_GROUPS.TRICEPS], equipment: EQUIPMENT.DUMBBELL },

    // LEGS
    { id: 'squat', name: 'Squat', muscleGroups: [MUSCLE_GROUPS.LEGS], equipment: EQUIPMENT.BARBELL },
    { id: 'front-squat', name: 'Front Squat', muscleGroups: [MUSCLE_GROUPS.LEGS], equipment: EQUIPMENT.BARBELL },
    { id: 'leg-press', name: 'Leg Press', muscleGroups: [MUSCLE_GROUPS.LEGS], equipment: EQUIPMENT.MACHINE },
    { id: 'lunges', name: 'Lunges', muscleGroups: [MUSCLE_GROUPS.LEGS], equipment: EQUIPMENT.DUMBBELL },
    { id: 'romanian-deadlift', name: 'Romanian Deadlift', muscleGroups: [MUSCLE_GROUPS.LEGS, MUSCLE_GROUPS.BACK], equipment: EQUIPMENT.BARBELL },
    { id: 'leg-curl', name: 'Leg Curl', muscleGroups: [MUSCLE_GROUPS.LEGS], equipment: EQUIPMENT.MACHINE },
    { id: 'leg-extension', name: 'Leg Extension', muscleGroups: [MUSCLE_GROUPS.LEGS], equipment: EQUIPMENT.MACHINE },
    { id: 'calf-raise', name: 'Calf Raise', muscleGroups: [MUSCLE_GROUPS.LEGS], equipment: EQUIPMENT.MACHINE },
    { id: 'hip-thrust', name: 'Hip Thrust', muscleGroups: [MUSCLE_GROUPS.LEGS], equipment: EQUIPMENT.BARBELL },
    { id: 'goblet-squat', name: 'Goblet Squat', muscleGroups: [MUSCLE_GROUPS.LEGS], equipment: EQUIPMENT.DUMBBELL },

    // CORE
    { id: 'plank', name: 'Plank', muscleGroups: [MUSCLE_GROUPS.CORE], equipment: EQUIPMENT.BODYWEIGHT },
    { id: 'crunches', name: 'Crunches', muscleGroups: [MUSCLE_GROUPS.CORE], equipment: EQUIPMENT.BODYWEIGHT },
    { id: 'leg-raise', name: 'Leg Raise', muscleGroups: [MUSCLE_GROUPS.CORE], equipment: EQUIPMENT.BODYWEIGHT },
    { id: 'russian-twist', name: 'Russian Twist', muscleGroups: [MUSCLE_GROUPS.CORE], equipment: EQUIPMENT.BODYWEIGHT },
    { id: 'cable-crunch', name: 'Cable Crunch', muscleGroups: [MUSCLE_GROUPS.CORE], equipment: EQUIPMENT.CABLE },
    { id: 'ab-wheel', name: 'Ab Wheel Rollout', muscleGroups: [MUSCLE_GROUPS.CORE], equipment: EQUIPMENT.BODYWEIGHT },
    { id: 'hanging-leg-raise', name: 'Hanging Leg Raise', muscleGroups: [MUSCLE_GROUPS.CORE], equipment: EQUIPMENT.BODYWEIGHT },
];

// Get exercises by muscle group
export function getExercisesByMuscle(muscleGroup) {
    return exercises.filter(ex => ex.muscleGroups.includes(muscleGroup));
}

// Get custom exercises from localStorage
export function getCustomExercises() {
    if (typeof window === 'undefined') return [];
    return JSON.parse(localStorage.getItem('gymtrack_custom_exercises') || '[]');
}

// Save custom exercise to localStorage
export function saveCustomExercise(exercise) {
    if (typeof window === 'undefined') return null;
    const customExercises = getCustomExercises();
    const newExercise = {
        ...exercise,
        id: `custom_${Date.now()}`,
        isCustom: true
    };
    customExercises.push(newExercise);
    localStorage.setItem('gymtrack_custom_exercises', JSON.stringify(customExercises));
    return newExercise;
}

// Get all exercises (built-in + custom)
export function getAllExercises() {
    return [...exercises, ...getCustomExercises()];
}

// Get exercise by ID (checks both built-in and custom)
export function getExerciseById(id) {
    const builtIn = exercises.find(ex => ex.id === id);
    if (builtIn) return builtIn;

    // Check custom exercises
    const customExercises = getCustomExercises();
    return customExercises.find(ex => ex.id === id);
}

// Search exercises (includes custom)
export function searchExercises(query) {
    const allExercises = getAllExercises();
    const lowerQuery = query.toLowerCase();
    return allExercises.filter(ex =>
        ex.name.toLowerCase().includes(lowerQuery) ||
        ex.muscleGroups.some(mg => mg.toLowerCase().includes(lowerQuery))
    );
}

// Pre-built workout templates
export const workoutTemplates = [
    {
        id: 'push-day',
        name: 'Push Day',
        muscleGroups: ['chest', 'shoulders', 'triceps'],
        exercises: [
            { exerciseId: 'bench-press', targetSets: 4, targetReps: '6-8' },
            { exerciseId: 'incline-dumbbell-press', targetSets: 3, targetReps: '8-10' },
            { exerciseId: 'dumbbell-shoulder-press', targetSets: 3, targetReps: '8-10' },
            { exerciseId: 'lateral-raise', targetSets: 3, targetReps: '12-15' },
            { exerciseId: 'tricep-pushdown', targetSets: 3, targetReps: '10-12' },
            { exerciseId: 'overhead-tricep-ext', targetSets: 3, targetReps: '10-12' },
        ]
    },
    {
        id: 'pull-day',
        name: 'Pull Day',
        muscleGroups: ['back', 'biceps'],
        exercises: [
            { exerciseId: 'deadlift', targetSets: 4, targetReps: '5-6' },
            { exerciseId: 'barbell-row', targetSets: 4, targetReps: '6-8' },
            { exerciseId: 'lat-pulldown', targetSets: 3, targetReps: '8-10' },
            { exerciseId: 'face-pulls', targetSets: 3, targetReps: '12-15' },
            { exerciseId: 'barbell-curl', targetSets: 3, targetReps: '8-10' },
            { exerciseId: 'hammer-curl', targetSets: 3, targetReps: '10-12' },
        ]
    },
    {
        id: 'legs-day',
        name: 'Legs Day',
        muscleGroups: ['legs', 'core'],
        exercises: [
            { exerciseId: 'squat', targetSets: 4, targetReps: '6-8' },
            { exerciseId: 'romanian-deadlift', targetSets: 3, targetReps: '8-10' },
            { exerciseId: 'leg-press', targetSets: 3, targetReps: '10-12' },
            { exerciseId: 'leg-curl', targetSets: 3, targetReps: '10-12' },
            { exerciseId: 'leg-extension', targetSets: 3, targetReps: '12-15' },
            { exerciseId: 'calf-raise', targetSets: 4, targetReps: '15-20' },
        ]
    },
    {
        id: 'upper-body',
        name: 'Upper Body',
        muscleGroups: ['chest', 'back', 'shoulders', 'biceps', 'triceps'],
        exercises: [
            { exerciseId: 'bench-press', targetSets: 4, targetReps: '6-8' },
            { exerciseId: 'barbell-row', targetSets: 4, targetReps: '6-8' },
            { exerciseId: 'overhead-press', targetSets: 3, targetReps: '8-10' },
            { exerciseId: 'lat-pulldown', targetSets: 3, targetReps: '10-12' },
            { exerciseId: 'dumbbell-curl', targetSets: 3, targetReps: '10-12' },
            { exerciseId: 'tricep-pushdown', targetSets: 3, targetReps: '10-12' },
        ]
    },
    {
        id: 'lower-body',
        name: 'Lower Body',
        muscleGroups: ['legs', 'core'],
        exercises: [
            { exerciseId: 'squat', targetSets: 4, targetReps: '6-8' },
            { exerciseId: 'romanian-deadlift', targetSets: 4, targetReps: '8-10' },
            { exerciseId: 'leg-press', targetSets: 3, targetReps: '10-12' },
            { exerciseId: 'lunges', targetSets: 3, targetReps: '10 each' },
            { exerciseId: 'leg-curl', targetSets: 3, targetReps: '12-15' },
            { exerciseId: 'calf-raise', targetSets: 4, targetReps: '15-20' },
        ]
    },
    {
        id: 'full-body',
        name: 'Full Body',
        muscleGroups: ['chest', 'back', 'legs', 'shoulders'],
        exercises: [
            { exerciseId: 'squat', targetSets: 3, targetReps: '8-10' },
            { exerciseId: 'bench-press', targetSets: 3, targetReps: '8-10' },
            { exerciseId: 'barbell-row', targetSets: 3, targetReps: '8-10' },
            { exerciseId: 'overhead-press', targetSets: 3, targetReps: '8-10' },
            { exerciseId: 'romanian-deadlift', targetSets: 3, targetReps: '10-12' },
            { exerciseId: 'dumbbell-curl', targetSets: 2, targetReps: '12-15' },
        ]
    }
];

// Pre-built training programs
export const trainingPrograms = [
    {
        id: 'ppl-6day',
        name: 'Push/Pull/Legs (6 Day)',
        description: 'Classic PPL split, 6 days per week',
        daysPerWeek: 6,
        schedule: [
            { day: 0, templateId: null, isRestDay: true, label: 'Rest' },
            { day: 1, templateId: 'push-day', isRestDay: false, label: 'Push' },
            { day: 2, templateId: 'pull-day', isRestDay: false, label: 'Pull' },
            { day: 3, templateId: 'legs-day', isRestDay: false, label: 'Legs' },
            { day: 4, templateId: 'push-day', isRestDay: false, label: 'Push' },
            { day: 5, templateId: 'pull-day', isRestDay: false, label: 'Pull' },
            { day: 6, templateId: 'legs-day', isRestDay: false, label: 'Legs' },
        ]
    },
    {
        id: 'upper-lower-4day',
        name: 'Upper/Lower Split (4 Day)',
        description: 'Balanced upper/lower split, great for intermediates',
        daysPerWeek: 4,
        schedule: [
            { day: 0, templateId: null, isRestDay: true, label: 'Rest' },
            { day: 1, templateId: 'upper-body', isRestDay: false, label: 'Upper' },
            { day: 2, templateId: 'lower-body', isRestDay: false, label: 'Lower' },
            { day: 3, templateId: null, isRestDay: true, label: 'Rest' },
            { day: 4, templateId: 'upper-body', isRestDay: false, label: 'Upper' },
            { day: 5, templateId: 'lower-body', isRestDay: false, label: 'Lower' },
            { day: 6, templateId: null, isRestDay: true, label: 'Rest' },
        ]
    },
    {
        id: 'full-body-3day',
        name: 'Full Body (3 Day)',
        description: 'Great for beginners or busy schedules',
        daysPerWeek: 3,
        schedule: [
            { day: 0, templateId: null, isRestDay: true, label: 'Rest' },
            { day: 1, templateId: 'full-body', isRestDay: false, label: 'Full Body' },
            { day: 2, templateId: null, isRestDay: true, label: 'Rest' },
            { day: 3, templateId: 'full-body', isRestDay: false, label: 'Full Body' },
            { day: 4, templateId: null, isRestDay: true, label: 'Rest' },
            { day: 5, templateId: 'full-body', isRestDay: false, label: 'Full Body' },
            { day: 6, templateId: null, isRestDay: true, label: 'Rest' },
        ]
    }
];

// Get template by ID
export function getTemplateById(id) {
    return workoutTemplates.find(t => t.id === id);
}

// Get program by ID
export function getProgramById(id) {
    return trainingPrograms.find(p => p.id === id);
}
