# Aurix Fitness — Complete File Tree

```
aurix-fitness/
├── .env.example
├── .gitignore
├── app.json
├── babel.config.js
├── eas.json
├── global.css
├── metro.config.js
├── nativewind-env.d.ts
├── package.json
├── package-lock.json
├── tailwind.config.js
├── tsconfig.json
├── PROJECT_STATUS.md
├── COMPLETE_FILE_TREE.md
│
├── assets/
│   └── fonts/                          (empty — fonts loaded via @expo-google-fonts)
│
├── app/
│   ├── _layout.tsx                     # Root layout: fonts, providers, auth-aware redirects
│   │
│   ├── (auth)/
│   │   ├── _layout.tsx
│   │   ├── welcome.tsx                 # Landing screen with hero + CTAs
│   │   ├── login.tsx
│   │   ├── signup.tsx
│   │   └── forgot-password.tsx
│   │
│   ├── (onboarding)/
│   │   ├── _layout.tsx
│   │   ├── profile-setup.tsx           # Step 1: name, DOB, gender, height
│   │   ├── activity-level.tsx          # Step 2: activity level selection
│   │   └── goal-setup.tsx              # Step 3: goal type/target/deadline, writes profile+goal
│   │
│   └── (tabs)/
│       ├── _layout.tsx                 # Bottom tab navigator
│       │
│       ├── dashboard/
│       │   ├── _layout.tsx
│       │   └── index.tsx               # XP, streak, calories, water, quests, goal progress
│       │
│       ├── workouts/
│       │   ├── _layout.tsx
│       │   ├── index.tsx               # Plan list + create plan modal + quick links
│       │   ├── [planId].tsx            # Plan detail/builder (edit sets/reps/weight targets)
│       │   ├── active-session.tsx      # Live workout logger (timer, sets, finish)
│       │   ├── exercise-library.tsx    # Browse/search exercises; picker mode for plans/sessions
│       │   ├── exercise/
│       │   │   └── [id].tsx            # Exercise detail + progress chart
│       │   └── history.tsx             # Workout history (expandable) + personal records
│       │
│       ├── nutrition/
│       │   ├── _layout.tsx
│       │   ├── index.tsx               # Calorie ring, macros, water, meal sections
│       │   └── add-food.tsx            # Food search, custom food creation, log to meal
│       │
│       ├── progress/
│       │   ├── _layout.tsx
│       │   ├── index.tsx               # Weight chart, active goal, measurements summary
│       │   ├── weight-log.tsx          # Weight history + add/delete entries
│       │   └── measurements.tsx        # Body measurements history + add/delete entries
│       │
│       └── profile/
│           ├── _layout.tsx
│           ├── index.tsx               # Profile overview, stats, nav links, sign out
│           ├── edit.tsx                # Edit name/username/DOB/gender/height
│           ├── achievements.tsx        # Achievement grid (locked/unlocked)
│           ├── goals.tsx               # Goal management (create/complete/delete)
│           └── settings.tsx            # Theme switcher, password change, sign out
│
└── src/
    ├── api/                            # Supabase query/mutation functions
    │   ├── auth.ts                     # Onboarding completion check/write
    │   ├── exercises.ts                # Exercise library + history queries
    │   ├── gamification.ts             # Daily quests, achievements, streak checks
    │   ├── goals.ts                    # Goal CRUD + progress calculation
    │   ├── nutrition.ts                # Food items, nutrition logs, water logs, totals
    │   ├── progress.ts                 # Weight logs, body measurements
    │   └── workouts.ts                 # Plans, sessions, sets, personal records
    │
    ├── components/
    │   ├── dashboard/
    │   │   └── StatCard.tsx            # Reusable metric card
    │   │
    │   ├── gamification/
    │   │   ├── AchievementCard.tsx
    │   │   ├── QuestCard.tsx
    │   │   └── XPBar.tsx
    │   │
    │   ├── nutrition/
    │   │   ├── MacroBar.tsx
    │   │   └── NutritionLogItem.tsx
    │   │
    │   ├── progress/
    │   │   └── GoalProgressCard.tsx
    │   │
    │   ├── ui/                         # Design system primitives
    │   │   ├── Badge.tsx
    │   │   ├── Button.tsx
    │   │   ├── Card.tsx
    │   │   ├── EmptyState.tsx
    │   │   ├── Input.tsx
    │   │   ├── Modal.tsx
    │   │   ├── ProgressRing.tsx
    │   │   ├── Screen.tsx
    │   │   ├── Skeleton.tsx
    │   │   ├── Text.tsx
    │   │   ├── Toast.tsx
    │   │   └── index.ts                # Barrel export
    │   │
    │   └── workouts/
    │       ├── ActiveSetRow.tsx
    │       ├── ExerciseCard.tsx
    │       ├── PlanCard.tsx
    │       ├── PlanExerciseRow.tsx
    │       └── SessionHistoryItem.tsx
    │
    ├── hooks/                          # React Query hooks
    │   ├── useAuth.ts
    │   ├── useElapsedSeconds.ts
    │   ├── useExercises.ts
    │   ├── useGamification.ts
    │   ├── useNutrition.ts
    │   ├── useProgress.ts
    │   └── useWorkouts.ts
    │
    ├── lib/
    │   ├── queryClient.ts              # React Query client config
    │   ├── supabase.ts                 # Supabase client (AsyncStorage persistence)
    │   └── validation.ts               # Zod schemas for all forms
    │
    ├── stores/                         # Zustand stores
    │   ├── authStore.ts                # Session state + auth methods
    │   ├── onboardingStore.ts          # Multi-step onboarding draft
    │   ├── themeStore.ts               # Light/dark/system theme
    │   ├── userStore.ts                # Profile fetch/update
    │   └── workoutSessionStore.ts      # In-progress workout session state
    │
    ├── theme/
    │   ├── colors.ts                   # Light/dark color tokens
    │   ├── index.ts                    # Barrel export
    │   ├── spacing.ts                  # Spacing/radius scale
    │   └── typography.ts               # Type scale
    │
    ├── types/
    │   └── database.types.ts           # All Supabase table types
    │
    └── utils/
        ├── calorieCalc.ts              # BMR/TDEE/macro/calorie-burn calculations
        ├── dateHelpers.ts              # Date formatting/parsing
        └── formatters.ts               # Number/weight/XP formatting
```

## File Count Summary

- **App routes**: 24 files (19 screens + 5 layout files)
- **Source files**: 47 files (7 API modules, 17 components, 7 hooks, 3 lib, 5 stores, 4 theme, 1 types, 3 utils)
- **Config/root**: 12 files
- **Total**: 83 project files (excluding `node_modules`, `package-lock.json` auto-generated content, and `.expo` cache)
