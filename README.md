# Next Task Manager

A responsive shared task list built with Next.js and Firebase. It supports
email/password authentication, HTTP-only session cookies for SSR, optimistic task
updates, live changes from Cloud Firestore, light and dark themes, and
installable PWA metadata.

## Deployed on vercel

https://next-task-manager-virid.vercel.app/

## Features

- Add, complete, reopen, and delete tasks
- Optimistic UI updates while server actions are running
- Real-time Cloud Firestore synchronization via `onSnapshot`
- Firebase email/password authentication with HTTP-only session cookies and logout
- Route protection that redirects unauthenticated users to `/login`
- Persistent light/dark theme preference
- Web app manifest and service worker registration

## Tech Stack

- Next.js 16 App Router
- React 19
- TypeScript
- Tailwind CSS 4
- Firebase Auth, Cloud Firestore, and Firebase Admin SDK
- ESLint 9

## Prerequisites

- Node.js 20 or newer
- npm
- A Firebase project

## Firebase Setup

1. Create a project in the [Firebase Console](https://console.firebase.google.com).
2. In **Build > Authentication > Sign-in method**, enable the **Email/Password** provider.
3. In **Build > Authentication > Users**, add at least one user account.
4. In **Build > Firestore Database**, create a Firestore database in production mode.
5. Deploy or paste the rules from [firestore.rules](firestore.rules) under **Firestore Database > Rules**:

```text
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {
    match /tasks/{taskId} {
      allow read, create, update, delete: if request.auth != null;
    }
  }
}
```

These rules make the `tasks` collection shared across all authenticated users.
Add a `user_id` field and check `resource.data.user_id == request.auth.uid` if
tasks should be private per user.

6. Register a **Web app** in **Project settings > Your apps** to obtain the
   public `NEXT_PUBLIC_FIREBASE_*` configuration values.
7. Generate a service account key in **Project settings > Service accounts > Generate new private key**
   for server-side session verification and Firestore writes.

## Environment Variables

Create a `.env.local` file in the repository root with both the public Firebase
Web SDK config and the server-only Firebase Admin credentials:

```dotenv
NEXT_PUBLIC_FIREBASE_API_KEY=your-api-key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.firebasestorage.app
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
NEXT_PUBLIC_FIREBASE_APP_ID=your-app-id

FIREBASE_PROJECT_ID=your-project-id
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project-id.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
```

Keep `FIREBASE_CLIENT_EMAIL` and `FIREBASE_PRIVATE_KEY` server-only (never
prefix them with `NEXT_PUBLIC_`).

## Local Development

Install dependencies and start the development server:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Unauthenticated users are
redirected to the login page.

## Available Scripts

| Command         | Purpose                              |
| --------------- | ------------------------------------ |
| `npm run dev`   | Start the Next.js development server |
| `npm run build` | Create a production build            |
| `npm run start` | Serve the production build           |
| `npm run lint`  | Run ESLint                           |

## Project Structure

```text
app/
  page.tsx              # Authenticated SSR task list page
  task-manager.tsx      # Optimistic task state and Firestore realtime listener
  task-item.tsx         # Individual task controls
  actions.ts            # Firestore Admin server actions
  api/session/route.ts  # HTTP-only Firebase session cookie endpoint
  login/                # Login UI, client auth form, and logout action
  setting-menu.tsx      # Theme and logout menu
  theme-toggle.tsx      # Persistent theme switch
  manifest.ts           # PWA web app manifest
  register-sw.tsx       # Service worker registration
public/
  sw.js                 # Service worker
  icon-*.png            # PWA and touch icons
utils/firebase/         # Firebase client, admin, session, and task helpers
firestore.rules         # Firestore security rules for authenticated access
proxy.ts                # Session cookie route protection
```

## Deployment

Build and run the app in a Node.js environment:

```bash
npm run build
npm run start
```

Configure all `NEXT_PUBLIC_FIREBASE_*` and `FIREBASE_*` environment variables
in your hosting provider (such as Vercel). If you deploy to a custom domain, add
it to **Authentication > Settings > Authorized domains** in the Firebase Console.
