# Aurix Fitness

## Get Your APK in 5 Steps

### Prerequisites (install once)
- **Node.js 18+** → https://nodejs.org (download LTS)
- **Git** → https://git-scm.com
- **Expo account (free)** → https://expo.dev/signup
- **EAS CLI** → run: `npm install -g eas-cli`

---

### Step 1 — Extract and enter the project
```bash
tar -xzf aurix-fitness-with-assets.tar.gz
cd aurix-fitness
```

### Step 2 — Install dependencies
```bash
npm install --legacy-peer-deps
```

### Step 3 — Link to your Expo account (ONE TIME ONLY)
```bash
eas login
eas init
```
- `eas login` → enter your expo.dev email + password
- `eas init` → press Enter to create a new project, it auto-fills `app.json`

### Step 4 — Push to GitHub
Create an empty repo on https://github.com/new (no README, no .gitignore), then:
```bash
git init
git add .
git commit -m "Initial commit: Aurix Fitness"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
git push -u origin main
```

### Step 5 — Add your Expo token to GitHub → build triggers automatically

1. Go to https://expo.dev/accounts/[your-username]/settings/access-tokens
2. Click **Create Token** → name it anything → copy the token
3. Go to your GitHub repo → **Settings** → **Secrets and variables** → **Actions** → **New repository secret**
4. Name: `EXPO_TOKEN` | Value: paste your token → **Add secret**
5. Go to **Actions** tab in your repo → click the workflow → **Run workflow**

EAS builds your APK in ~10–15 minutes. You get a download link at **https://expo.dev** under your project's Builds tab.

---

## Project Info
- **Backend**: Supabase (already live, no setup needed)
- **Database**: Fully provisioned with schema, RLS, and seed data
- **TypeScript**: Passes strict mode with zero errors
- **Screens**: 19 fully functional screens (auth, workouts, nutrition, progress, profile, gamification)

## Local Testing (optional, fastest way to preview)
```bash
npx expo start
```
Install **Expo Go** on your phone → scan the QR code → app runs instantly.
