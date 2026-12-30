# CABOOT!

Learn. Play. Compete. Stages 1 to 5 (foundation, quiz builder, live engine, scoring, reports and admin) of the project documentation.

## Run it
Needs Node 22+ and PostgreSQL.

    cp .env.example .env      # set DATABASE_URL
    npm install
    npm run db:deploy
    npm run dev               # web app, port 3000
    npm run realtime          # game server, port 3001 (second terminal)

Set REALTIME_SECRET in .env first (openssl rand -hex 32). To test from phones,
set APP_URL to http://<your computer's IP>:3000 and open that address everywhere.

Tests: `npm test`, and `npm run test:integration` (needs the database).

## Not done yet
- Password reset links print to the server console in development. No email provider is set up.
- Rate limiting is in memory (single instance only).
- Organisations have tables but no screens. Make an admin with `npm run make-admin -- email`.
- No multi-select, subject or visibility fields yet.
- Live updates use one `session:state` event instead of the separate events in section 12.
- One realtime server instance only (no Redis). No nickname filter yet.
- No content or nickname reporting queue yet.
- Next: Stage 6, load, security and accessibility testing, then deployment.
