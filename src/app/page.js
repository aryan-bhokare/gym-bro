'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { getActiveProgram, getStats, getWorkoutsThisWeek, setActiveProgram } from '@/lib/storage';
import { getTemplateById, getProgramById, trainingPrograms, getExerciseById } from '@/data/exercises';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import { cn } from '@/lib/utils';
import { Activity, Calendar, Trophy, Zap, ChevronRight, User } from 'lucide-react';

export default function Dashboard() {
  const [activeProgram, setActiveProgramState] = useState(null);
  const [stats, setStats] = useState(null);
  const [todayWorkout, setTodayWorkout] = useState(null);
  const [weekStatus, setWeekStatus] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showProgramModal, setShowProgramModal] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  function loadData() {
    const program = getActiveProgram();
    const statsData = getStats();
    const weekWorkouts = getWorkoutsThisWeek();

    setActiveProgramState(program);
    setStats(statsData);

    if (program) {
      // Calculate today's workout
      const today = new Date().getDay(); // 0 = Sunday
      const todaySchedule = program.schedule?.find(s => s.day === today);

      if (todaySchedule && !todaySchedule.isRestDay) {
        // Check if this is a custom program (has exercises array) or built-in (has templateId)
        if (todaySchedule.exercises && todaySchedule.exercises.length > 0) {
          // Custom program - exercises are stored directly
          setTodayWorkout({
            ...todaySchedule,
            exercises: todaySchedule.exercises.map(ex => ({
              ...ex,
              exercise: getExerciseById(ex.exerciseId)
            }))
          });
        } else if (todaySchedule.templateId) {
          // Built-in program - need to look up template
          const template = getTemplateById(todaySchedule.templateId);
          setTodayWorkout({
            ...todaySchedule,
            template,
            exercises: template?.exercises.map(ex => ({
              ...ex,
              exercise: getExerciseById(ex.exerciseId)
            }))
          });
        } else {
          setTodayWorkout({ ...todaySchedule, exercises: [] });
        }
      } else {
        setTodayWorkout({ isRestDay: true, label: 'Rest Day' });
      }

      // Calculate week status
      const weekStatuses = program.schedule?.map(daySchedule => {
        const dayWorkouts = weekWorkouts.filter(w => {
          const workoutDay = new Date(w.date).getDay();
          return workoutDay === daySchedule.day;
        });

        return {
          ...daySchedule,
          completed: dayWorkouts.length > 0,
          isToday: daySchedule.day === today
        };
      }) || [];
      setWeekStatus(weekStatuses);
    }

    setIsLoading(false);
  }

  function handleSelectProgram(programId) {
    const program = getProgramById(programId);
    if (program) {
      const activeProgram = {
        ...program,
        startDate: new Date().toISOString(),
        currentWeek: 1
      };
      setActiveProgram(activeProgram);
      setShowProgramModal(false);
      loadData();
    }
  }

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  if (isLoading) {
    return (
      <main className="min-h-screen bg-background p-4 md:p-8 flex items-center justify-center">
        <div className="text-cyber-primary animate-pulse text-xl font-mono">LOADING SYSTEM...</div>
      </main>
    );
  }

  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen bg-background p-4 md:p-6 pb-24 max-w-5xl mx-auto"
    >
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tighter uppercase italic">
            <span className="text-gradient">Gym</span> Bro
          </h1>
          <p className="text-muted-foreground text-sm font-mono mt-1">
            {new Date().toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'long',
              day: 'numeric'
            }).toUpperCase()}
          </p>
        </div>
        <Button variant="secondary" size="icon" href="/profile" className="rounded-full">
          <User className="w-5 h-5" />
        </Button>
      </div>

      {!activeProgram && (
        <Card className="text-center py-12 border-cyber-primary/30">
          <div className="text-6xl mb-6">🏋️</div>
          <h2 className="text-2xl font-bold mb-2">Welcome, Operator</h2>
          <p className="text-muted-foreground mb-8 max-w-md mx-auto">
            Initialize your training protocol to begin data collection and muscle hypertrophy.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Button onClick={() => window.location.href = '/programs/create'} variant="primary">
              Initialize Custom Program
            </Button>
            <Button onClick={() => setShowProgramModal(true)} variant="outline">
              Load Preset Protocol
            </Button>
          </div>
        </Card>
      )}

      {activeProgram && todayWorkout && (
        <div className="space-y-6">
          {/* Today's Stats Grid */}
          <div className="grid grid-cols-3 gap-3 md:gap-6">
            <Card className="p-4 flex flex-col items-center justify-center border-cyber-primary/20 bg-cyber-dark/40" hover>
              <Activity className="w-6 h-6 text-cyber-primary mb-2" />
              <div className="text-2xl font-bold font-mono">{stats?.workoutsThisWeek || 0}</div>
              <div className="text-xs text-muted-foreground uppercase tracking-widest">This Week</div>
            </Card>
            <Card className="p-4 flex flex-col items-center justify-center border-cyber-secondary/20 bg-cyber-dark/40" hover>
              <Zap className="w-6 h-6 text-cyber-secondary mb-2" />
              <div className="text-2xl font-bold font-mono">{stats?.streak || 0}</div>
              <div className="text-xs text-muted-foreground uppercase tracking-widest">Streak</div>
            </Card>
            <Card className="p-4 flex flex-col items-center justify-center border-cyber-warning/20 bg-cyber-dark/40" hover>
              <Trophy className="w-6 h-6 text-cyber-warning mb-2" />
              <div className="text-2xl font-bold font-mono">{stats?.totalPRs || 0}</div>
              <div className="text-xs text-muted-foreground uppercase tracking-widest">PRs</div>
            </Card>
          </div>

          {/* Today's Workout Hero */}
          <Card className={cn(
            "relative overflow-hidden border-2",
            todayWorkout.isRestDay ? "border-cyber-gray" : "border-cyber-primary"
          )}>
            <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
              <h1 className="text-9xl font-black text-cyber-primary transform translate-x-8 -translate-y-8">
                {todayWorkout.isRestDay ? 'REST' : 'GO'}
              </h1>
            </div>

            <div className="relative z-10">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="w-2 h-2 rounded-full bg-cyber-primary animate-pulse" />
                    <span className="text-xs font-mono text-cyber-primary uppercase">Current Task</span>
                  </div>
                  <h2 className="text-3xl font-bold uppercase tracking-wide">
                    {todayWorkout.isRestDay ? 'System Cool-down' : todayWorkout.label || todayWorkout.template?.name || 'Workout'}
                  </h2>
                </div>
                {!todayWorkout.isRestDay && todayWorkout.exercises && (
                  <div className="bg-cyber-primary/10 text-cyber-primary px-3 py-1 rounded text-xs font-bold border border-cyber-primary/30">
                    {todayWorkout.exercises.length} EXERCISES
                  </div>
                )}
              </div>

              {!todayWorkout.isRestDay && todayWorkout.exercises && (
                <div className="space-y-3 mb-8">
                  {todayWorkout.exercises.slice(0, 4).map((ex, index) => (
                    <div key={index} className="flex justify-between items-center py-2 border-b border-cyber-slate/50 last:border-0">
                      <span className="font-medium">{ex.exercise?.name || ex.exerciseId}</span>
                      <span className="font-mono text-sm text-cyber-secondary">{ex.targetSets} × {ex.targetReps}</span>
                    </div>
                  ))}
                  {todayWorkout.exercises.length > 4 && (
                    <p className="text-xs text-muted-foreground text-center mt-2 italic">
                      + {todayWorkout.exercises.length - 4} additional protocols
                    </p>
                  )}
                </div>
              )}

              {todayWorkout.isRestDay ? (
                <div className="bg-cyber-gray/30 p-4 rounded-lg border border-cyber-slate">
                  <p className="text-muted-foreground">Recovery mode active. Tissue regeneration in progress. 💤</p>
                </div>
              ) : (
                <Button className="w-full" size="lg" onClick={() => window.location.href = '/workout'}>
                  INITIATE WORKOUT <ChevronRight className="w-4 h-4 ml-2" />
                </Button>
              )}
            </div>
          </Card>

          {/* Week Overview */}
          <Card className="p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold uppercase tracking-wider text-sm text-muted-foreground">Weekly Cycle</h3>
              <span className="text-xs font-mono text-cyber-primary">{activeProgram.name}</span>
            </div>
            <div className="grid grid-cols-7 gap-2">
              {weekStatus.map((day, index) => (
                <div
                  key={index}
                  className={cn(
                    "flex flex-col items-center p-2 rounded-lg border transition-all",
                    day.isToday
                      ? "bg-cyber-primary/20 border-cyber-primary scale-110 shadow-neon-blue font-bold"
                      : "bg-cyber-dark border-cyber-slate opacity-70",
                    day.completed && "bg-cyber-success/20 border-cyber-success"
                  )}
                >
                  <span className="text-[10px] uppercase mb-1">{dayNames[day.day]}</span>
                  <span className="text-lg">
                    {day.completed ? '✅' : day.isToday ? '◎' : day.isRestDay ? '—' : '○'}
                  </span>
                </div>
              ))}
            </div>
          </Card>

          {/* Program Progress */}
          <div className="px-2">
            <div className="flex justify-between text-xs mb-2 font-mono">
              <span>PROGRESS</span>
              <span>WEEK {activeProgram.currentWeek || 1} / {activeProgram.duration_weeks || activeProgram.durationWeeks || 12}</span>
            </div>
            <div className="h-2 bg-cyber-gray rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cyber-primary to-cyber-secondary shadow-neon-purple"
                style={{ width: `${((activeProgram.currentWeek || 1) / (activeProgram.duration_weeks || activeProgram.durationWeeks || 12)) * 100}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Program Selection Modal */}
      {showProgramModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm" onClick={() => setShowProgramModal(false)}>
          <Card className="w-full max-w-md max-h-[80vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-6 sticky top-0 bg-cyber-dark/95 backdrop-blur py-2 z-10 border-b border-cyber-slate">
              <h3 className="text-xl font-bold uppercase">Select Protocol</h3>
              <Button variant="ghost" size="icon" onClick={() => setShowProgramModal(false)}>✕</Button>
            </div>
            <div className="space-y-4">
              {trainingPrograms.map(program => (
                <div
                  key={program.id}
                  className="group p-4 rounded-lg border border-cyber-slate hover:border-cyber-primary bg-cyber-dark hover:bg-cyber-slate/30 transition-all cursor-pointer"
                  onClick={() => handleSelectProgram(program.id)}
                >
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-bold group-hover:text-cyber-primary transition-colors">{program.name}</h4>
                    <span className="text-xs bg-cyber-gray px-2 py-1 rounded text-muted-foreground">{program.daysPerWeek}d/wk</span>
                  </div>
                  <p className="text-sm text-muted-foreground">{program.description}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}
    </motion.main>
  );
}

