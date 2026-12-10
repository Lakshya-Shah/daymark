# Daymark

Daymark is a personal workspace for habits, reflections, reading, and open source tools.

## Run locally

Install Node.js 24 or later, then run:

```sh
npm install
npm run dev
```

Open http://127.0.0.1:5173. Create an account for a fresh workspace, or continue as a guest to explore sample habits and check-ins. A guest can explicitly upgrade through Settings and keep the workspace. If Daymark finds data from the earlier browser-only demo on the same origin, it imports that data on first guest sign-in.

## Data and deployment

React and Vite serve the UI. The same origin also serves the Node API. By default, SQLite creates the database in `data/daymark.sqlite` and applies the migrations in `server/migrations`. The API stores each account's habits, logs, notes, reading progress, and preferences in scoped resources. Cookies carry opaque session IDs and are HTTP-only. Passwords are hashed using scrypt.

- `npm run build` builds the frontend.
- `npm run preview` serves a local preview with the API.
- `npm start` serves the build and API with secure cookies. Deploy behind HTTPS and set `DAYMARK_ORIGIN` to the public origin.
- See `.env.example` for the database path, email, and server configuration.

New accounts require a six-digit email verification code before signup completes. Codes expire after 10 minutes and are single-use. Existing accounts can sign in as before. In dev and preview, verification codes and password reset links go to the private `data/recovery-mail.jsonl` outbox unless Resend is configured. For inbox delivery, set `RESEND_API_KEY` and `DAYMARK_EMAIL_FROM` (from a verified domain). Set `DAYMARK_ORIGIN` for production password reset links.

Browser reminders require notification permission and run while Daymark is open. The library links to selected public domain and open access editions. App downloads open official release or installer pages so you can choose the right package for your device.

### Supabase PostgreSQL

1. In Supabase, open **Connect → Session pooler** and copy the PostgreSQL URI. Fill in the database password and percent-encode any special characters in it. Add the completed URI as `DAYMARK_POSTGRES_URL` in your server's private `.env` file. Supabase’s direct URI also works on networks that support it. [Supabase connection guide](https://supabase.com/docs/guides/database/connecting-to-postgres).
2. Run `npm run db:check`. It verifies the connection and applies Daymark’s schema in a transaction. Daymark uses the private `daymark` schema and its existing HTTP-only authentication, with queries scoped to the signed-in account. Keep this schema out of Supabase’s Data API exposed schemas. This setup uses the migration in `server/migrations/002_postgres_workspace.mjs`. The older SQL under `supabase/migrations` belongs to a different data model.
3. To carry existing SQLite accounts and workspace data over, stop local writes and run `npm run db:import-sqlite` before starting the app with the new connection. The one-time import requires an empty Daymark destination. It copies password hashes, active session hashes, data, and revisions in one transaction, and leaves the SQLite source intact. Outstanding password recovery links need to be requested again.
4. Start or restart Daymark. `GET /api/health` checks the active database. With `DAYMARK_POSTGRES_URL` unset, Daymark uses SQLite.

The URI stays on the server. Use the optional `DAYMARK_POSTGRES_CA_FILE` if your Supabase connection requires a downloaded CA certificate. TLS certificate verification stays enabled.

Daymark manages sign-in through its Node API. Daymark accounts live in the Supabase PostgreSQL table `daymark.accounts`. The dashboard's Authentication → Users screen lists accounts managed by Supabase Auth. To check registered Daymark account totals from the project's SQL Editor, run `SELECT count(*) FROM daymark.accounts WHERE guest = 0;`.

### Vercel

Deploy the repository on Node.js 24. Vercel serves the Vite build and routes `/api/*` through the Daymark Node function. Set these server-side variables under **Project Settings → Environment Variables**, then redeploy:

- `DAYMARK_POSTGRES_URL` with the private Supabase PostgreSQL connection string.
- `DAYMARK_POSTGRES_CA_PEM` with the full contents of the Supabase CA certificate, including the BEGIN and END lines. The local certificate path is specific to your machine.
- `RESEND_API_KEY` and `DAYMARK_EMAIL_FROM` for verification emails and password recovery. The sender must be on a verified domain.
- `DAYMARK_ORIGIN` with your production origin, such as `https://daymark-two-delta.vercel.app`.
- `SUPABASE_URL` and `SUPABASE_SECRET_KEY` if Daymark accounts should also appear in the Supabase Auth directory.

Visit `/api/health` after deploying. It should return `{"ok":true}` once the deployed function can reach Supabase.

## Checks and shortcuts

- `npm test` runs habit scheduling, streak, completion, and focus timer tests.
- `npm run test:api` runs account, recovery, and isolation tests against a disposable local database.
- Use **Ctrl/⌘ + K** to search. **N** opens a new habit, or a new note when Notes is already active. **Shift + N** creates a note from any workspace page.

## Design and assets

See [the design changelog](DESIGN-CHANGELOG.md) for the redesign and verification details.

The books shelf uses edition artwork from [Project Gutenberg](https://www.gutenberg.org/ebooks/4507), [Standard Ebooks](https://standardebooks.org/ebooks/marcus-aurelius/meditations/george-long), and [Open Library](https://openlibrary.org/). The Apps directory uses artwork from the listed projects. GIMP’s Wilber artwork is by Aryeom Han, under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). [GIMP artwork credits](https://www.gimp.org/about/linking.html).
