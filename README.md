# Next Task Manager

A responsive shared task list built with Next.js and Supabase. It supports
email/password authentication, optimistic task updates, live changes from
Supabase Realtime, light and dark themes, and installable PWA metadata.

## Deployed on vercel

https://next-task-manager-virid.vercel.app/

## Features

- Add, complete, reopen, and delete tasks
- Optimistic UI updates while server actions are running
- Real-time insert, update, and delete synchronization
- Supabase email/password authentication and logout
- Route protection that redirects unauthenticated users to `/login`
- Persistent light/dark theme preference
- Web app manifest and service worker registration

## Tech Stack

- Next.js 16 App Router
- React 19
- TypeScript
- Tailwind CSS 4
- Supabase Auth, database, and Realtime
- ESLint 9

## Prerequisites

- Node.js 20 or newer
- npm
- A Supabase project

## Supabase Setup

1. Create a project in [Supabase](https://supabase.com).
2. In **Authentication > Providers**, enable the Email provider.
3. Create at least one user in **Authentication > Users**, or configure your
   preferred Supabase sign-up flow.
4. In the Supabase SQL editor, create the task table and policies:

```sql
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  done boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.tasks enable row level security;

create policy "Authenticated users can read tasks"
  on public.tasks
  for select
  to authenticated
  using (true);

create policy "Authenticated users can add tasks"
  on public.tasks
  for insert
  to authenticated
  with check (true);

create policy "Authenticated users can update tasks"
  on public.tasks
  for update
  to authenticated
  using (true)
  with check (true);

create policy "Authenticated users can delete tasks"
  on public.tasks
  for delete
  to authenticated
  using (true);
```

5. Enable Realtime for the `public.tasks` table in Supabase under
   **Database > Replication**.

The policies above make the list shared across authenticated users. Add a
`user_id` column and restrict the policies by owner if tasks must be private.

## Environment Variables

Copy the project values from **Project Settings > API** into a `.env.local`
file in the repository root:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
```

Do not place a secret service-role key in this file or in browser-visible code.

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
  page.tsx             # Authenticated task list page
  task-manager.tsx     # Task state and realtime subscriptions
  task-item.tsx        # Individual task controls
  actions.ts           # Supabase server actions
  login/               # Login UI and authentication actions
  setting-menu.tsx     # Theme and logout menu
  theme-toggle.tsx     # Persistent theme switch
  manifest.ts          # PWA web app manifest
  register-sw.tsx      # Service worker registration
public/
  sw.js                # Service worker
  icon-*.png           # PWA and touch icons
utils/supabase/        # Browser, server, and middleware Supabase clients
proxy.ts               # Authentication/session middleware
```

## Deployment

Build and run the app in a Node.js environment:

```bash
npm run build
npm run start
```

Configure `NEXT_PUBLIC_SUPABASE_URL` and
`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` as environment variables in your hosting
provider. Add the deployed URL to the Supabase authentication redirect settings
when configuring additional auth flows or providers.
