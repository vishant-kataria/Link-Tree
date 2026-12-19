![Link Tree](docs/showcase/banner.jpg)

# Vishant's Link Tree

My personal link-in-bio page. The public page displays my profile and links, and the password-protected editor at `/link-tree/admin` lets me update them in Neon Postgres.

[Open the live page](https://vishant.me/link-tree)

![Public link page with illustrated background](docs/showcase/screen.jpg)

### Publishing a link

```mermaid
flowchart LR
  Owner[Profile editor] --> Auth[Authentication]
  Auth --> Settings[Settings API]
  Settings --> DB[(Neon PostgreSQL)]
  DB --> Page[Public link page]
  Defaults[Bundled defaults] --> Page
```

## Code map

- [Public page](app/page.tsx) and [interactive experience](components/experience.tsx)
- [Profile defaults](lib/config.ts) and [settings API](app/api/settings/route.ts)
- [Editor](app/admin/page.tsx) and [authentication route](app/api/auth/route.ts)

## Local setup

Use Node.js 24 and run `npm ci`. In the project root, create an ignored `.env.local` file with two server-only variables:

- `DATABASE_URL` is the connection string for the Neon branch and database that hold the site data.
- `ADMIN_PASSWORD_HASH` is the lowercase SHA-256 hex digest of the UTF-8 string `connect-admin-v2:` followed immediately by the admin password.

For a new database, initialize the tables in the Neon SQL Editor:

```sql
CREATE TABLE IF NOT EXISTS public.settings (id text PRIMARY KEY, value text NOT NULL);
CREATE TABLE IF NOT EXISTS public.sessions (token text PRIMARY KEY, expires bigint NOT NULL);
CREATE TABLE IF NOT EXISTS public.attempts (ip text PRIMARY KEY, count integer NOT NULL, until bigint NOT NULL);
```

Run the checks and start the preview from PowerShell:

```powershell
npm.cmd run lint
npm.cmd run build:vercel
npm.cmd run start:vercel -- -p 3000
```

Open http://localhost:3000/link-tree. The first save from the admin editor writes the profile to Neon. The default profile lives in `lib/config.ts` and the avatar in `public/vishant-profile.jpeg`.

## Deploy to Vercel

Import this repository, select the project root, and set both environment variables for Production before deploying. The build settings are in `vercel.json`. Verify a live admin edit by opening the public page in a private window.

## Attribution

[Sakuga VFX](https://github.com/finktheartist/sakuga-vfx) by finktheartist is distributed under the MIT license included in `public/sakuga-vfx/`. The site also includes the license accompanying the Vite plugin in `scripts/vite/`.

---

[☕ Buy me a coffee](https://payments.vishant.me/) — Powered by my own self-hosted UPI payment verification system.
