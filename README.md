# CABEX Quiz

**Create. Play. Compete.**

CABEX Quiz is an interactive quiz and live competition platform for individuals, educators, teams and organisations. It is a product of CABEX. Teachers create quizzes, host PIN-based live sessions, and review player performance. Players can join as guests using a game PIN; registered student accounts can retain their results.

## Current product capabilities

- Teacher and student registration, sign-in, sign-out and profile updates.
- Teacher-owned quiz creation, editing, publishing, archiving and deletion.
- Multiple-choice and true/false questions, question timers, explanations and configurable points.
- Live hosting with six-digit PINs, guest nicknames, reconnect support and late-join settings.
- Server-authoritative answer validation, scoring, leaderboard, pause/resume and game completion.
- Teacher reports and CSV export for completed sessions.
- Platform administration, account search, suspension and audit history.

## Requirements

- Node.js 22 or later.
- PostgreSQL 15 or later (PostgreSQL 18 is supported by the pg driver).
- npm.

## Local development (Windows PowerShell)

1. Install dependencies:

   ```powershell
   npm install
   ```

2. Create your local environment file:

   ```powershell
   Copy-Item .env.example .env
   ```

3. Edit `.env` and set a database URL for a dedicated CABEX Quiz database, plus a unique random `REALTIME_SECRET` of at least 32 characters. Do not reuse or commit passwords or secrets.

   Generate a 32-byte secret in PowerShell:

   ```powershell
   $bytes = New-Object byte[] 32
   $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
   $rng.GetBytes($bytes)
   [BitConverter]::ToString($bytes).Replace("-", "").ToLower()
   $rng.Dispose()
   ```

   Example variable names (replace values locally):

   ```env
   DATABASE_URL="postgresql://caboot:YOUR_PASSWORD@localhost:5432/caboot"
   APP_URL="http://localhost:3000"
   REALTIME_SECRET="YOUR_RANDOM_SECRET_AT_LEAST_32_CHARACTERS"
   REALTIME_PORT="3001"
   ```

4. Apply committed migrations and generate Prisma Client:

   ```powershell
   npm run db:deploy
   npx prisma generate
   ```

5. Run the web app and realtime game server in separate terminals:

   Terminal 1:
   ```powershell
   npm run dev
   ```

   Terminal 2:
   ```powershell
   npm run realtime
   ```

6. Open http://localhost:3000.

For phone testing on the same Wi-Fi, set `APP_URL` to your computer's LAN IP and use that same address from every phone. Configure Windows Firewall to allow the required local development ports. Never expose the development server directly to the public internet.

## Verification commands

Run these before merging or deploying:

```powershell
npm run lint
npm test
npm run test:integration
npm run build
```

Integration tests require the dedicated test database configured by the test setup. Do not point tests at a production database.

## Create a platform administrator

After registering the account normally, run:

```powershell
npm run make-admin -- your-account@example.com
```

Only do this for a trusted account.

## Current limitations — not production ready yet

- Password reset delivery is not implemented. In development the reset URL is logged to the server console; production currently logs a warning instead of sending an email.
- Rate limiting uses process memory. It is not shared between instances and should be replaced by Redis or another shared store before scaling.
- Organisation tables exist, but organisation management, invitations, membership controls and organisation-level reporting screens are not implemented.
- Quiz question types currently include multiple choice and true/false only. Multi-select, subject taxonomy, quiz visibility and richer media support remain future work.
- Live updates currently use a consolidated `session:state` event.
- The realtime server is a single instance; horizontal scaling and Redis adapter support are not implemented.
- Nickname moderation, content reporting and abuse-review workflows are not implemented.
- There is no configured CI workflow, automated deployment pipeline, production observability or load-test gate yet.
- Privacy policy, terms, data retention/deletion workflows, institution onboarding and child-safeguarding review must be completed before use with real school populations.
- Accessibility, security, load and end-to-end testing must be completed before production launch.

## Release sequence

1. **Stabilisation:** get lint, unit tests, integration tests and production build passing on a clean environment.
2. **Core QA:** test registration, permissions, quiz editing, PIN joins, reconnects, duplicate answers, timer boundaries, pause/resume, completion, reports and CSV export.
3. **Operational readiness:** reliable email provider, shared rate limiting, backups, monitoring, error reporting, secrets management and deployment separation for web/realtime processes.
4. **Institution features:** organisation screens, teacher invitations, membership roles and institution reports.
5. **Trust and safety:** nickname/content moderation, reporting queues, audit review, privacy/retention controls and child-safeguarding review.
6. **Scale and accessibility:** load tests, realtime multi-instance support, keyboard/screen-reader testing and mobile device QA.

A successful local development run is not evidence of production readiness.
