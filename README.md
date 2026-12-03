# Neural Track

Personal execution workspace combining daily non-negotiable focus, degree & study tracking, solo venture telemetry, client delivery & scope discipline, habit/training streaks, idea waitlisting, and an achievement ledger — backed by Google Sign-In and Firebase Firestore cloud sync.

## Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons, Three.js interactive constellation backdrop
- **Auth & Persistence**: Firebase Authentication (Google Sign-In) + Cloud Firestore (`users/{userId}/workspaces/primary`) with automatic offline write caching that uploads and clears its offline cache once back online

## Local Development

```bash
npm install
npm run dev
```

Runs at `http://localhost:3000`.

### Checks

```bash
npm run lint        # TypeScript type-check
npm run lint:rules  # Validate Firestore security rules
npm run build       # Production bundle -> dist/
```

## Deploying from GitHub

Neural Track builds as a static single-page app into `dist/`.

1. Push this repository to GitHub (keep `firebase-applet-config.json` tracked so client Firebase configuration is available at build time).
2. Connect the repository to **Vercel**, **Netlify**, **Firebase Hosting**, or **GitHub Pages**:
   - **Vercel / Netlify / Firebase Hosting**:
     - Build command: `npm run build`
     - Output directory: `dist`
   - **GitHub Pages (project subpath `https://<user>.github.io/<repo>/`)**:
     - Set `VITE_BASE_PATH=/<repo>/` when running `npm run build` (for example in a GitHub Actions workflow).
3. **Required for Google Sign-In on a live host**:
   - Open **Firebase Console → Authentication → Settings → Authorized domains** and add your deployed hostname (e.g. `your-app.vercel.app` or `username.github.io`).
4. Keep Firestore security rules up to date by deploying `firestore.rules` to your Firebase project when modified.

## Continuing Development in Google AI Studio

- Commit and push your changes cleanly to your GitHub repo (`src/`, `firestore.rules`, `firebase-applet-config.json`, `vite.config.ts`, `package.json`).
- Keep `src/types/neuralTrack.ts`, `src/lib/workspaceSync.ts`, `firebase-blueprint.json`, and `firestore.rules` aligned whenever adding new top-level workspace fields.
