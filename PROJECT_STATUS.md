# Aurix Fitness — Project Status

_Last updated: end of current session_

## 1. Completed Phases

- **Phase 0 — Architecture & Database**: Folder structure, full Postgres schema, RLS policies (owner-scoped on all user tables; public read on exercises/food_items/achievements/quests), gamification triggers (XP award, level recalculation, streak tracking, workout-completion quest/achievement checks, water/weight quest checks), and seed data (29 exercises, 30 food items, 10 achievements, 3 daily quest templates). Live on Supabase project `fitness7.0` (ref `tekksdvajaqeytkpvpdd`, region ap-south-1).
- **Phase 1 — Scaffold, Auth, Onboarding**: Expo + TypeScript project scaffold (package.json, app.json, eas.json, babel/metro/tailwind config), NativeWind theming (light/dark via Zustand + system detection), Supabase client with AsyncStorage session persistence, full auth flow (signup, login, forgot password, persistent sessions via `onAuthStateChange`), and 3-step onboarding (profile info → activity level → goal setup) that writes to `profiles` and creates the initial `goals` + `weight_logs` rows.
- **Phase 2 — Dashboard & Workouts**: Dashboard (XP bar, streak, today's workout count, calories/water summary, active goal progress, daily quests, quick actions). Full workout module: plan list + create, plan builder (add/remove/edit exercise targets), exercise library with category filters + search, exercise detail with progress chart, active session logger (live timer, set-by-set logging, add exercise mid-session), workout history with expandable set detail, and personal records tab.
- **Phase 3 — Progress Tracking**: Weight chart (14-day trend), weight log history with add/delete, body measurements (chest/waist/hips/bicep/thigh) with history and add/delete, active goal summary card.
- **Phase 4 — Nutrition & Goals**: Calorie ring with BMR/TDEE-based daily goal (Mifflin-St Jeor), macro bars (protein/carbs/fat with 30/40/30 split goals), meal-by-meal logging (breakfast/lunch/dinner/snack) with food search and custom food creation, water intake tracking with quick-add buttons. Goals screen: create/complete/delete goals with progress bars.
- **Phase 5 — Gamification**: XP system with level formula (`level = floor(sqrt(xp/100)) + 1`), server-side XP awards via Postgres triggers on workout completion/water/weight logging, daily quest auto-assignment (`ensureTodaysQuests`), streak tracking + client-side streak-achievement check (`checkStreakAchievements`), achievement showcase grid (locked/unlocked states), XP transaction audit log.
- **Phase 6 — Profile**: Profile overview (avatar initial, stats, XP bar, workout/streak/record counts), edit profile modal, achievements grid, goals management, settings (theme switcher light/dark/system, password change, sign out).

**TypeScript compiles with zero errors** (`npx tsc --noEmit` passes clean). `npm install` completes successfully (1220 packages, no unresolved peers after explicit async-storage install).

## 2. Pending Phases / Work

- **Asset generation**: `app.json` references `./assets/icon.png`, `./assets/splash.png`, `./assets/adaptive-icon.png` — **none of these files exist**. This is the single blocking item for `expo prebuild` / EAS builds (see Known Build Errors).
- **EAS project linking**: `app.json` → `extra.eas.projectId` is a placeholder (`REPLACE_WITH_EAS_PROJECT_ID`). Must run `eas init` or `eas build:configure` to populate.
- **GitHub repository**: Not yet created/pushed. No GitHub connector was available; requires manual repo creation by the user (commands provided in README).
- **Daily quest cron**: `ensureTodaysQuests` lazily creates today's quest rows on first app load each day (works correctly for a single-user mobile app), but there is no scheduled job — this is by design for this architecture, not a gap, but worth noting if multi-device same-day sync edge cases matter.
- **EAS Android credentials**: First `eas build -p android` run will prompt to generate a new Android keystore — not yet generated.

## 3. Known Build Errors

| Issue | Severity | Fix |
|---|---|---|
| Missing `assets/icon.png`, `assets/splash.png`, `assets/adaptive-icon.png` | **Blocking** for `expo prebuild`/EAS build (not for `expo start` in Expo Go, which tolerates missing assets with a warning) | User must add 1024×1024 icon, splash image, and adaptive icon foreground PNGs to `/assets` before running `eas build` |
| `extra.eas.projectId` placeholder in `app.json` | Blocking for EAS builds specifically | Run `eas init` from project root (writes the real project ID automatically) |
| `package-lock.json` was generated with `--legacy-peer-deps` | Non-blocking, but flag for CI | Re-run `npm install --legacy-peer-deps` on fresh clones (documented in README) |

No other build errors. TypeScript strict mode passes with zero errors across `app/` and `src/`.

## 4. Screens — Fully Functional (19/19 planned)

All screens are wired to live Supabase data (no mock data, no placeholder content):

- `(auth)`: welcome, login, signup, forgot-password
- `(onboarding)`: profile-setup, activity-level, goal-setup
- `(tabs)/dashboard`: index
- `(tabs)/workouts`: index (plan list), [planId] (builder), active-session, exercise-library, exercise/[id], history
- `(tabs)/nutrition`: index, add-food
- `(tabs)/progress`: index, weight-log, measurements
- `(tabs)/profile`: index, edit, achievements, goals, settings

## 5. Screens — Missing

**None from the originally agreed scope.** Two items from the *initial* request were explicitly descoped during planning:

- **Progress photos** — removed at user's request before Phase 0 (database schema has no photo storage table; `(tabs)/progress/photos.tsx` was never created and is not in the route layout).
- **Nutrition `water.tsx` modal** — not created as a separate route; water tracking is fully implemented inline on the nutrition index screen instead (functionally equivalent, fewer files).

## 6. Database

Supabase project: **fitness7.0** (`tekksdvajaqeytkpvpdd`, ap-south-1)
- 18 tables, all with RLS enabled
- 3 trigger functions (`handle_new_user`, `recalc_level`, `handle_workout_completed`, `handle_water_logged`, `handle_weight_logged`) plus helper functions `award_xp` and `update_streak`
- Seed data loaded: 29 exercises, 30 food items, 10 achievements, 3 quest templates
- Anon key is embedded in `.env.example` (safe — RLS protects all data; anon key alone grants no data access without a valid user session)

## 7. Next Steps (recommended order)

1. Generate/add app icon, splash, and adaptive icon PNGs to `/assets`
2. `eas init` to populate the real EAS project ID
3. Create GitHub repo, push (see README)
4. `eas build -p android --profile preview` to generate first test APK
