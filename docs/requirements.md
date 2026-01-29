# GymTrack Pro - Requirements Document

## 1. Project Overview

**App Name:** GymTrack Pro  
**Purpose:** A comprehensive fitness tracking application that allows users to log workouts, track progress, and gain insights through analytics.

**Target Users:**
- Gym enthusiasts who want to track their progress
- Beginners looking for workout guidance
- Athletes monitoring their strength gains
- Anyone wanting data-driven fitness insights

---

## 2. Core Features

### 2.1 Workout Logging

| Feature | Description | Priority |
|---------|-------------|----------|
| **Exercise Selection** | Browse and select from a library of exercises categorized by muscle group | High |
| **Weight Tracking** | Log weight used for each set (kg/lbs toggle) | High |
| **Sets & Reps** | Record number of sets and reps per exercise | High |
| **Rest Timer** | Built-in timer between sets with customizable duration | Medium |
| **Workout Duration** | Auto-track total workout time | High |
| **Notes** | Add notes to individual exercises or entire workout | Medium |
| **Quick Log** | Repeat previous workout with one tap | High |

### 2.2 Exercise Library

| Feature | Description | Priority |
|---------|-------------|----------|
| **Pre-built Exercises** | 200+ exercises with muscle group tags | High |
| **Custom Exercises** | Add your own exercises | High |
| **Exercise Categories** | Chest, Back, Shoulders, Arms, Legs, Core, Cardio | High |
| **Exercise Instructions** | Text/image guides for proper form | Medium |
| **Search & Filter** | Find exercises quickly | High |

### 2.3 Workout Templates

| Feature | Description | Priority |
|---------|-------------|----------|
| **Create Templates** | Save workout routines as reusable templates | High |
| **Pre-built Programs** | PPL, Upper/Lower, Full Body, Bro Split templates | Medium |
| **Schedule Workouts** | Assign templates to specific days | Medium |
| **Template Sharing** | Export/import workout templates | Low |

### 2.4 Training Programs & Scheduling ⭐ NEW

> [!IMPORTANT]
> This is a core feature that lets users follow structured training programs (like Push/Pull/Legs) for a set duration and see their daily scheduled workout.

| Feature | Description | Priority |
|---------|-------------|----------|
| **Create Training Program** | Set up a multi-week/month program (e.g., PPL for 12 weeks) | High |
| **Program Duration** | Define how long to follow a program (weeks/months) | High |
| **Weekly Schedule** | Assign workouts to specific days (Mon=Push, Tue=Pull, etc.) | High |
| **Today's Workout View** | Dashboard shows what workout is scheduled for today | High |
| **Rest Days** | Mark specific days as rest/recovery days | High |
| **Program Templates** | Pre-built programs (PPL, Upper/Lower, Full Body, etc.) | Medium |
| **Program Progress** | Track how far you are in your current program | High |
| **Switch Programs** | Easily switch to a new program when current one ends | Medium |
| **Program History** | View past programs you've completed | Medium |

#### Program Types Supported

| Program Type | Days/Week | Schedule Example |
|--------------|-----------|------------------|
| **Push/Pull/Legs (PPL)** | 6 days | Push → Pull → Legs → Push → Pull → Legs → Rest |
| **Upper/Lower Split** | 4 days | Upper → Lower → Rest → Upper → Lower → Rest → Rest |
| **Full Body** | 3 days | Full → Rest → Full → Rest → Full → Rest → Rest |
| **Bro Split** | 5 days | Chest → Back → Shoulders → Arms → Legs → Rest → Rest |
| **Custom** | Flexible | User-defined schedule |

#### Today's Workout Dashboard

When user opens the app, they see:

```
┌─────────────────────────────────────────┐
│  📅 Thursday, January 30                │
│                                         │
│  🏋️ TODAY'S WORKOUT                     │
│  ┌─────────────────────────────────┐   │
│  │  PULL DAY                       │   │
│  │  ─────────────────────────────  │   │
│  │  • Deadlift          4×6        │   │
│  │  • Barbell Rows      4×8        │   │
│  │  • Lat Pulldown      3×10       │   │
│  │  • Face Pulls        3×15       │   │
│  │  • Bicep Curls       3×12       │   │
│  │                                 │   │
│  │  [START WORKOUT]                │   │
│  └─────────────────────────────────┘   │
│                                         │
│  📊 Program: Push/Pull/Legs             │
│  ⏱️ Week 4 of 12 | Day 25 of 84         │
│                                         │
│  📆 This Week:                          │
│  Mon ✅  Tue ✅  Wed ✅  Thu 🔵  Fri ⚪  Sat ⚪  Sun 😴│
│  Push   Pull   Legs  Pull  Push  Legs  Rest  │
└─────────────────────────────────────────┘
```

#### Weekly Overview

| Day | Workout | Status |
|-----|---------|--------|
| Monday | Push | ✅ Completed |
| Tuesday | Pull | ✅ Completed |
| Wednesday | Legs | ✅ Completed |
| **Thursday** | **Pull** | 🔵 **Today** |
| Friday | Push | ⚪ Upcoming |
| Saturday | Legs | ⚪ Upcoming |
| Sunday | Rest | 😴 Rest Day |

---

## 3. Analytics & Progress Tracking

### 3.1 Performance Analytics

| Feature | Description | Priority |
|---------|-------------|----------|
| **Personal Records (PRs)** | Track and celebrate new PRs for each exercise | High |
| **Progress Charts** | Visualize weight/volume progression over time | High |
| **Volume Tracking** | Total weight lifted per session/week/month | High |
| **One Rep Max (1RM) Calculator** | Estimate 1RM based on logged sets | Medium |
| **Muscle Group Distribution** | Pie chart showing which muscles you train most | Medium |
| **Weekly Summary** | Automated weekly progress reports | High |

### 3.2 Historical Data

| Feature | Description | Priority |
|---------|-------------|----------|
| **Workout History** | Browse all past workouts by date | High |
| **Exercise History** | View all instances of a specific exercise | High |
| **Calendar View** | Monthly calendar with workout indicators | High |
| **Streak Tracking** | Track consecutive workout days/weeks | Medium |
| **Compare Workouts** | Side-by-side comparison of two sessions | Low |

---

## 4. Additional Recommended Features

### 4.1 Body Metrics Tracking

| Feature | Description | Priority |
|---------|-------------|----------|
| **Body Weight Log** | Track weight changes over time | High |
| **Body Measurements** | Chest, arms, waist, thighs, etc. | Medium |
| **Progress Photos** | Take and compare transformation photos | Medium |
| **BMI Calculator** | Auto-calculate BMI from height/weight | Low |
| **Body Fat % Estimation** | Track body composition changes | Low |

### 4.2 Goals & Motivation

| Feature | Description | Priority |
|---------|-------------|----------|
| **Goal Setting** | Set weight/strength/workout frequency goals | High |
| **Achievements/Badges** | Unlock badges for milestones | Medium |
| **Progress Notifications** | Celebrate when you hit new PRs | Medium |
| **Workout Reminders** | Customizable notification reminders | Medium |
| **Motivational Quotes** | Daily fitness motivation | Low |

### 4.3 Smart Features

| Feature | Description | Priority |
|---------|-------------|----------|
| **Smart Suggestions** | Suggest weight increases based on performance | Medium |
| **Fatigue Detection** | Alert when performance is declining | Low |
| **Rest Day Recommendations** | Suggest rest based on training intensity | Low |
| **Workout Recommendations** | Suggest exercises for muscle balance | Low |

### 4.4 Social Features (Optional)

| Feature | Description | Priority |
|---------|-------------|----------|
| **Profile** | Personal fitness profile | Low |
| **Share Workouts** | Share to social media | Low |
| **Leaderboards** | Compare with friends | Low |
| **Community Challenges** | Participate in fitness challenges | Low |

---

## 5. User Interface Requirements

### 5.1 Dashboard
- **Today's workout** status (completed/pending)
- **Quick stats** (weekly workouts, current streak, recent PRs)
- **Quick actions** (Start Workout, View History, Analytics)
- **Upcoming scheduled workouts**

### 5.2 Workout Screen
- Easy exercise addition with search
- Clear display of sets/reps/weight
- Previous performance shown for reference
- Timer integration
- Swipe to complete sets

### 5.3 Analytics Screen
- Interactive charts and graphs
- Date range selection
- Export functionality (PDF/CSV)
- Drill-down into specific exercises

### 5.4 Design Principles
- **Dark mode** as default (gym-friendly)
- **Large touch targets** (easy to use with sweaty hands)
- **Minimal typing** (quick input methods)
- **Offline support** (works without internet)
- **Fast performance** (no lag during workouts)

---

## 6. Technical Requirements

### 6.1 Platform Options


| Option | Pros | Cons |
|--------|------|------|
| **Web App (PWA)** | Cross-platform, easy updates, no app store | Slightly less native feel |
| **React Native** | True native feel, offline capable | Requires app store deployment |
| **Flutter** | Great performance, single codebase | Larger app size |

> **Recommendation:** Start with a Progressive Web App (PWA) for quick development and cross-platform support. Can be installed on phones like a native app.

### 6.2 Data Storage

| Requirement | Solution |
|-------------|----------|
| Local storage | IndexedDB / LocalStorage for offline use |
| Cloud sync | Optional cloud backup (Firebase/Supabase) |
| Data export | JSON/CSV export capability |
| Data import | Import from other apps |

### 6.3 Performance Requirements
- App loads in < 2 seconds
- Smooth 60fps animations
- Works offline completely
- Syncs when online

---

## 7. Data Models

### 7.1 Core Entities

```
User
├── id
├── name
├── email
├── preferences (units, theme, etc.)
└── createdAt

Exercise
├── id
├── name
├── muscleGroups[]
├── equipment
├── instructions
└── isCustom

Workout
├── id
├── userId
├── date
├── duration
├── notes
├── exercises[]
│   ├── exerciseId
│   ├── sets[]
│   │   ├── reps
│   │   ├── weight
│   │   ├── isWarmup
│   │   └── notes
│   └── restTime
└── templateId (optional)

Template
├── id
├── name
├── muscleGroups[] (e.g., ["chest", "triceps", "shoulders"])
├── exercises[]
│   ├── exerciseId
│   ├── targetSets
│   └── targetReps
└── isDefault (pre-built or custom)

TrainingProgram ⭐ NEW
├── id
├── userId
├── name (e.g., "Push/Pull/Legs")
├── startDate
├── endDate
├── durationWeeks
├── weeklySchedule[]
│   ├── dayOfWeek (0-6, Sunday-Saturday)
│   ├── templateId (or null for rest day)
│   └── isRestDay
├── isActive
└── progress
    ├── currentWeek
    ├── currentDay
    └── completedWorkouts[]

BodyMetric
├── id
├── userId
├── date
├── weight
├── measurements{}
└── photos[]

PersonalRecord
├── id
├── userId
├── exerciseId
├── weight
├── reps
└── date
```

---

## 8. MVP Scope (Phase 1)

For the initial release, focus on these core features:

### ✅ Must Have
- [ ] User registration/login
- [ ] Exercise library (50+ exercises)
- [ ] Log workouts (exercises, sets, reps, weight)
- [ ] **Training Programs** - Create/follow structured programs (PPL, Upper/Lower, etc.) ⭐
- [ ] **Today's Workout Dashboard** - See scheduled workout for today ⭐
- [ ] **Weekly Schedule** - Assign workouts to specific days ⭐
- [ ] View workout history
- [ ] Basic analytics (weight progression chart)
- [ ] Personal records tracking
- [ ] Dark mode UI
- [ ] Offline support

### 🔄 Phase 2
- [ ] Workout templates
- [ ] Body weight/measurements tracking
- [ ] Rest timer
- [ ] Weekly summary reports
- [ ] Goal setting
- [ ] Calendar view

### 🚀 Phase 3
- [ ] Progress photos
- [ ] Achievements/badges
- [ ] Smart suggestions
- [ ] Data export/import
- [ ] Social features

---

## 9. Success Metrics

| Metric | Target |
|--------|--------|
| Workout logging time | < 30 seconds per exercise |
| App load time | < 2 seconds |
| User retention (7-day) | > 60% |
| Workouts logged per user/week | > 3 |
| PR celebration rate | 100% of new PRs highlighted |

---

## 10. Competitive Analysis

| App | Strengths | Weaknesses |
|-----|-----------|------------|
| **Strong** | Great UI, social features | Paid features, complex |
| **JEFIT** | Large exercise library | Dated UI, ads |
| **Hevy** | Clean design, free | Limited analytics |
| **FitNotes** | Simple, free | No cloud sync |

**Our Differentiators:**
- 🎯 Focus on analytics and insights
- ⚡ Fast, frictionless logging
- 📊 Beautiful visualizations
- 💪 Smart PR detection and celebration
- 🌙 Gym-optimized dark UI

---

## 11. Next Steps

1. **Review & Approve** this requirements document
2. **Choose technology stack** (PWA recommended)
3. **Create UI/UX wireframes**
4. **Build MVP** (Phase 1 features)
5. **Test & iterate**
6. **Launch & gather feedback**

---

> [!TIP]
> Would you like me to start building this app? I can create a working prototype with the core features - workout logging, exercise library, and basic analytics!
