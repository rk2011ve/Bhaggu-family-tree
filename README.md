# Kinfolk Family Tree

Kinfolk is a minimal, mobile-first private family tree for roughly 100–200 relatives. It is an installable React + Vite Progressive Web App with an immediately usable sample mode and an optional Supabase backend for authentication, records, approvals, and private photo storage.

## Features

- Email magic-link or invitation-code sign-in
- Touch-friendly family tree with pan, pinch zoom, and generation branches
- Member profiles with name, optional/familiar name, photo, birth date, spouse, parents, children, phone, location, and notes
- Search by member name, optional name, family branch, mobile number, or email address
- Local **+ Add** form for new children and profile corrections; confirmation and duplicate protection prevent accidental repeat submissions
- Local Admin Review page with Pending count, request modification, approval/rejection, and controls to modify or safely delete approved records on that device
- Add and edit suggestions held for admin approval
- Admin approval and rejection queue
- Complete JSON backup export and approval-gated JSON import
- Offline-capable installable PWA
- Built-in 95-person, seven-generation Bhaggu family tree, combining the historical chart with confirmed family updates
- Responsive layout for phones, tablets, and desktops

## Requirements

- Node.js 20.19+ or 22.12+ (Node.js 24 is also supported)
- npm 10+
- A Supabase project only when you are ready to use shared production data

## Install and run

From this folder in PowerShell:

```powershell
npm.cmd install
npm.cmd run dev
```

Open the local URL printed by Vite, normally `http://localhost:5173`.

The React app opens in local family mode when no `.env` file is present. The standalone HTML keeps tree viewing public and includes a local-only access preview: `111111` demonstrates member access and `999999` demonstrates admin access. These preview controls are automatically hidden on the published GitHub Pages site. They are not production security and must be replaced by Supabase email OTP before publishing the update workflow.

When Supabase is connected, these invitation codes are available:

- Member invitation: `FAMILY2026`
- Admin invitation: `ADMIN2026`
- Any valid email address signs in locally as a regular member

Local-mode updates live only in the current browser session. Connect Supabase for private shared persistence, authentication, and continuous family updates.

## Test and production build

```powershell
npm.cmd run test
npm.cmd run lint
npm.cmd run build
npm.cmd run preview
```

## Supabase setup

1. Create a Supabase project. Do not expose the service-role key in this app.
2. In **SQL Editor**, run [`supabase/schema.sql`](supabase/schema.sql) once. It creates the tables, row-level security policies, invitation functions, approval workflow, private photo bucket, one family, and sample invitation codes.
3. In **Authentication → Providers**, enable Email and Anonymous Sign-Ins. Anonymous auth is used to turn a valid invitation code into a private family session.
4. Copy `.env.example` to `.env`:

   ```powershell
   Copy-Item .env.example .env
   ```

5. In **Project Settings → API**, copy the project URL and anon/publishable key into `.env`:

   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```

6. Restart `npm.cmd run dev`.
7. Sign in with `ADMIN2026` to create the first admin session. Replace the demonstration invitation codes in the `invitations` table before inviting family members. Store new codes as an uppercase SHA-256 hash; never store plain invitation codes.
8. Email login works for users who already have a row in `profiles`. Invite new users by code first, or create their profile as part of your own invitation workflow. Add your local and eventual production URLs under **Authentication → URL Configuration**.

If you installed an earlier version of the schema, run [`supabase/migrations/002_alternate_name.sql`](supabase/migrations/002_alternate_name.sql) once to add optional/familiar names.

### Optional: load the on-screen Bhaggu family into Supabase

The app deliberately keeps the initial chart data local. Before adding Supabase credentials, sign in locally as an admin, open **Data**, and export the JSON. After connecting Supabase, sign in with the admin invitation and import that file. The chart already uses Supabase-compatible UUIDs, and the import enters the review queue before becoming visible.

## Data and approval model

Visible family records are stored in `family_members`. Regular members never write directly to that table. Additions, edits, and imports are inserted into `change_requests`; only an admin can run the security-definer approval function that publishes them. Row-level security confines reads and changes to the signed-in user's family.

Photos are limited to JPEG, PNG, or WebP files up to 5 MB in the private `family-photos` bucket. The app uses short-lived signed URLs for display.

JSON exports contain all family record fields and private storage references, not the image bytes themselves.

## Project structure

```text
public/                 PWA icon
src/
  components/           Focused UI views and sheets
  data/                 Built-in sample family
  lib/                  Tree relationships and Supabase client
  services/             Supabase operations
  test/                 Test environment setup
  App.jsx                Application state and workflows
  styles.css             Mobile-first design system
supabase/schema.sql      Database, RLS, storage, and approval functions
vite.config.js           Vite, tests, and PWA manifest
```

## Privacy notes

- Use only the public anon/publishable key in `.env`; it is protected by row-level security.
- Never commit `.env` or a Supabase service-role key.
- Replace demo invitation codes and limit their use count before real family use.
- Review phone numbers, locations, notes, and photos with your family before adding them.

## PWA installation

In a supported browser, open the app and choose **Install app** or **Add to Home Screen**. Installation is offered on `localhost` and on HTTPS origins. No deployment is included in this project.

## Share one offline HTML file

Generate the view-only family file with:

```powershell
npm.cmd run build:share
```

Send `Bhaggu-Family-Tree.html` through WhatsApp as a document. The recipient downloads it and chooses **Open in browser**. It contains the family data, design, search, branch expansion, and profile viewer in one file; it needs no login, internet connection, installation, or Supabase account.
