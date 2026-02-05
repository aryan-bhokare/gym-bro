import { createClient } from '@/lib/supabase/client';

// --- Profiles ---

export async function getProfile(userId) {
    const supabase = createClient();
    const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

    return { data, error };
}

export async function updateProfile(userId, updates) {
    const supabase = createClient();
    const { data, error } = await supabase
        .from('profiles')
        .upsert({ id: userId, ...updates })
        .select()
        .single();

    return { data, error };
}

// --- Programs ---

export async function saveProgram(program) {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return { error: { message: 'Not authenticated' } };

    // Prepare program object for DB
    const dbProgram = {
        id: program.id, // Ensure this ID is unique or let DB generate it? DB is text, so we can use existing logic
        user_id: user.id,
        name: program.name,
        duration_weeks: program.duration_weeks || program.durationWeeks,
        days_per_week: program.days_per_week || program.daysPerWeek,
        schedule: program.schedule,
        start_date: program.startDate,
        current_week: program.currentWeek,
        created_at: new Date().toISOString(),
        is_active: true // Default to active if saving via "Create Program" usually sets it active?
    };

    // If we want only one active program, we might need to deactivate others first
    // await supabase.from('programs').update({ is_active: false }).eq('user_id', user.id);

    const { data, error } = await supabase
        .from('programs')
        .upsert(dbProgram)
        .select()
        .single();

    return { data, error };
}

export async function getPrograms() {
    const supabase = createClient();
    const { data, error } = await supabase
        .from('programs')
        .select('*')
        .order('created_at', { ascending: false });

    return { data, error };
}

export async function getActiveProgram() {
    const supabase = createClient();
    const { data, error } = await supabase
        .from('programs')
        .select('*')
        .eq('is_active', true)
        .single();

    // Note: .single() returns error if 0 rows, which is expected if no active program
    if (error && error.code === 'PGRST116') return { data: null, error: null };

    return { data, error };
}

export async function getProgramById(programId) {
    const supabase = createClient();
    const { data, error } = await supabase
        .from('programs')
        .select('*')
        .eq('id', programId)
        .single();

    return { data, error };
}

export async function deleteProgram(programId) {
    const supabase = createClient();
    const { error } = await supabase
        .from('programs')
        .delete()
        .eq('id', programId);

    return { error };
}


// --- Workouts ---

export async function saveWorkout(workout) {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return { error: { message: 'Not authenticated' } };

    // 1. Insert Workout
    const dbWorkout = {
        id: workout.id,
        user_id: user.id,
        name: workout.templateName || workout.name, // Handle different naming conventions
        date: workout.date || new Date().toISOString(),
        duration_minutes: workout.duration,
        created_at: workout.completedAt || new Date().toISOString()
    };

    const { error: workoutError } = await supabase
        .from('workouts')
        .upsert(dbWorkout);

    if (workoutError) return { error: workoutError };

    // 2. Insert Sets
    // Flatten exercises -> sets
    const setsToInsert = [];
    workout.exercises.forEach(ex => {
        ex.sets.forEach((set, idx) => {
            setsToInsert.push({
                workout_id: workout.id,
                exercise_id: ex.exerciseId,
                set_number: idx + 1,
                weight: parseFloat(set.weight),
                reps: parseInt(set.reps),
                completed: true
            });
        });
    });

    if (setsToInsert.length > 0) {
        const { error: setsError } = await supabase
            .from('workout_sets')
            .insert(setsToInsert);

        if (setsError) return { error: setsError };
    }

    return { data: dbWorkout, error: null };
}

export async function getRecentWorkouts() {
    const supabase = createClient();
    const { data, error } = await supabase
        .from('workouts')
        .select('*')
        .order('date', { ascending: false })
        .limit(10);

    return { data, error };
}

export async function getWorkoutStats() {
    const supabase = createClient();
    // This is a bit heavy for client-side, typically better purely via SQL or RPC
    // But for now, let's fetch basic counts
    const { count, error } = await supabase
        .from('workouts')
        .select('*', { count: 'exact', head: true });

    return { count, error };
}


// --- Custom Exercises ---

export async function saveCustomExercise(exercise) {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return { error: { message: 'Not authenticated' } };

    const dbExercise = {
        id: exercise.id,
        user_id: user.id,
        name: exercise.name,
        muscle_groups: exercise.muscleGroups,
        equipment: exercise.equipment || 'other'
    };

    const { data, error } = await supabase
        .from('custom_exercises')
        .upsert(dbExercise)
        .select()
        .single();

    return { data, error };
}

export async function getCustomExercises() {
    const supabase = createClient();
    const { data, error } = await supabase
        .from('custom_exercises')
        .select('*');

    return { data, error };
}
