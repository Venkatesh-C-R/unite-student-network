# UNITE backend

Node.js + Express 5 + MySQL API for UNITE. Sessions are stored in MySQL (cookie `unite.sid`), there are no passwords (everyone signs in with a 6-digit code sent to their email), and every SQL query uses placeholders.

## Run it

```bash
brew services start mysql      # MySQL must be running
cp .env.example .env           # then fill it in (see Settings below)
npm install
npm run db:setup               # creates tables, loads the 44 programmes, upgrades an older database (safe to re-run)
npm run dev                    # http://127.0.0.1:4000, restarts on file changes
npm test                       # 56 integration tests against the unite_test database (.env.test)
npm run seed:demo              # optional: demo students, groups, a poll, points, solo claims and OD requests (dev database only)
```

Demo sign-in after `seed:demo` (development only): `26dm001@psgtech.ac.in` (owner of Team Nova) through `26dm012@psgtech.ac.in`, `demo.faculty@psgtech.ac.in`, `demo.hod@psgtech.ac.in` (a second faculty account) and `demo.admin@psgtech.ac.in`; they sign in with the fixed code set in `DEMO_LOGIN_CODE` (ignored in production). The demo includes three verified wins, a pending join request for Team Nova, a poll, and two pending claims (one from a joint team of two groups) for the faculty account to review, four verified and two pending solo claims, three OD requests (one waiting for both Demo Faculty and Demo HOD, one waiting for Demo Faculty, one approved) and three open reports for the admin console. Re-running the command resets all demo data, including its `uploads/demo-*.pdf` certificates and letters.

The frontend dev server (`frontend/`, port 5173) proxies `/api` to this server.

Create a faculty or admin account (they do not use student sign-up):

```bash
npm run staff -- --email someone@psgtech.ac.in --name "Dr. V. Umarani" --role faculty
# Staff emails must end in @psgtech.ac.in or @psgias.ac.in (for faculty whose official address is at PSG IAS)
```

After pulling new code, run `npm run db:setup` again. It changes existing tables in place and keeps your data.

## Settings (`.env`)

Copy `.env.example` to `.env` (and to `.env.test` with `DB_NAME=unite_test` for the tests). `.env` and `.env.test` hold the database password and session secret. They are git-ignored; never commit them.

| Variable | Meaning |
|---|---|
| `MAIL_PROVIDER` | `console` (codes printed in the server log), `smtp`, `brevo` or `resend`; or several in order, e.g. `smtp,brevo`, so the next one sends when one fails or hits its daily limit |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS` | SMTP login for `smtp`. For a Google Workspace account: `smtp.gmail.com`, `465`, the address, and an app password |
| `RATE_LIMIT_OTP_PER_IP` / `RATE_LIMIT_VERIFY_PER_IP` | Optional. Sign-in requests per IP every 15 minutes (default 300 / 600; high because a campus shares one IP) |
| `MAIL_FROM` | Sender, e.g. `UNITE <unite.team@gmail.com>`; must be verified with the provider |
| `BREVO_API_KEY` / `RESEND_API_KEY` | API key for the chosen provider |
| `APP_ORIGIN` | The site's origin; other origins are refused on POST/PUT/PATCH/DELETE |

**Email provider tip:** a college Google Workspace account (`smtp`) can send about 2,000 emails a day, and mail between `psgtech.ac.in` addresses stays inside the college. Brevo's free plan (300 a day) can send from a single verified address with no domain, so it makes a good backup. Resend needs a verified domain before it can send to addresses other than your own. See [DEPLOY.md](../DEPLOY.md) for a free production setup.

## Decisions used (change in code if the team decides otherwise)

| Topic | Current rule | Where |
|---|---|---|
| Group size / programmes | Max 6, one per programme, checked under a row lock on the group | `src/services/groups.js` |
| Joining | Request → leader or second in command approves; a student may be in only one union (unique key), and joining cancels their other requests and invites. The leader can also invite a student, who accepts or declines | `src/routes/groups.js` |
| Leadership | Groups are called unions in the app. The creator is leader (`owner`); the leader can name one second in command (`deputy`), who can also approve join requests | `src/routes/groups.js` |
| Leader leaves | Second in command becomes leader, else the longest-standing member; empty group is deleted | `src/routes/groups.js` |
| Sign-up | Only `rollno@psgtech.ac.in`; emailed code (6 digits, 10 min, 5 tries) for both sign-up and sign-in; no passwords. Staff accounts (made with `npm run staff`) may also be `@psgias.ac.in` | `src/routes/auth.js`, `src/config.js` |
| Staying signed in | A sign-in lasts on that device until the user logs out; each visit renews it for 400 days (the longest a browser keeps a cookie) | `src/app.js` |
| Sign-in limits | Every 15 minutes: 5 code requests and 10 code checks per email address, plus a loose per-IP cap (300 / 600) so a campus sharing one IP is never blocked | `src/routes/auth.js`, `src/config.js` |
| Email failure | If no provider can send, the code is discarded and the student is told to try again in a few minutes | `src/lib/otp.js`, `src/lib/mailer.js` |
| Email length | At most 30 characters (college emails are about 21), checked on the server, in the sign-in box and by `npm run staff` | `src/lib/validate.js` |
| Flyers | Students and faculty post PNG/JPG flyer photos (≤ 10 MB, stored at most 2000 px on the long side) with a caption of up to 2000 characters whose links are clickable; the poster can edit the caption later; anyone signed in can like and comment; union members share with their union; the poster or an admin can delete | `src/routes/flyers.js` |
| Points for multi-group teams | **Every** group in the event team gets the full points | `src/routes/achievements.js` |
| Scoring | 100/70/50/45/…/15, participation 10; ×1.0 college, ×1.5 state, ×2.0 national | `src/lib/scoring.js` |
| Below 10th | Submit as “participation” | `src/routes/achievements.js` |
| Host category | Student picks; reviewer can correct it when approving | `src/routes/achievements.js` |
| Evidence and uploads | 1–5 files, PDF/PNG/JPG, content checked. PDFs ≤ 3 MB, stored as they are. Photos ≤ 10 MB, then shrunk with sharp: at most 2400 px on the long side (2000 for flyers), JPEG quality 82 with full colour detail (4:4:4), turned upright, camera metadata such as GPS removed; a small PNG that is already smaller stays PNG. A 7 MB phone photo is stored at about 0.5–1 MB. Visible to submitter, team groups and reviewers | `src/lib/uploads.js` |
| Solo claims | A student claims their own result at an event with 1–5 proof files; faculty or admins verify it with the same scoring table; one pending or verified solo claim per student per event; the points count only on the solo leaderboard, never for a union | `src/routes/solo.js` |
| OD requests | A student uploads the OD letter (one PDF ≤ 3 MB or photo ≤ 10 MB, required), gives the purpose and dates (at most 30 days) and sends it to 1–5 faculty by email; each email must belong to a faculty account. Only those faculty see it and decide; it is approved when all of them accept, and one rejection (with a reason) rejects it. The student can withdraw it while it is waiting | `src/routes/od.js` |
| Roles | `student`, `faculty` (reviews claims, decides OD requests sent to them), `admin` (reviews, reports, roles, suspensions) | `src/middleware/auth.js` |
| Role changes | A student in any group cannot be made faculty/admin until they leave their groups (groups are students-only) | `src/routes/admin.js` |
| Suspension | Suspended users are signed out on their next request and cannot sign in; their data and group places are kept | `src/routes/admin.js` |

## API overview

All paths start with `/api`. Send `X-UNITE: 1` on every non-GET request.

- **Auth:** `POST /auth/otp`, `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`, `GET /auth/programmes`
- **Profile & people:** `GET/PUT /me/profile`, `GET /students?q=&programmeId=&interest=`, `GET /students/suggested`, `GET /students/:id`
- **Friends:** `GET /friends`, `GET /friends/requests`, `POST /friends/requests`, `POST /friends/requests/:id/accept|reject|cancel`, `DELETE /friends/:userId`
- **Safety:** `GET/POST /blocks`, `DELETE /blocks/:userId`, `POST /reports`
- **Groups:** `GET /groups`, `GET /groups/mine`, `POST /groups`, `GET/PATCH /groups/:id`, `POST /groups/:id/join-requests`, `DELETE /groups/:id/join-requests/mine`, `POST /groups/:id/join-requests/:rid/approve|reject`, `PUT /groups/:id/deputy`, `POST /groups/:id/invites`, `DELETE /groups/:id/members/:userId|me`
- **Invites:** `GET /invites`, `POST /invites/:id/accept|decline`
- **Polls:** `GET/POST /groups/:id/polls`, `POST /polls/:id/vote`
- **Events:** `GET/POST /events`, `GET /events/:id`, `POST /events/:id/teams`, `POST /events/:id/teams/:teamId/groups`
- **Achievements:** `POST /achievements` (multipart, field `evidence`), `GET /achievements/mine`, `GET /evidence/:id`
- **Solo claims:** `POST /solo-claims` (multipart, field `evidence`), `GET /solo-claims/mine`, `GET /solo-evidence/:id`
- **Review (faculty/admin):** `GET /review/achievements?status=&q=`, `POST /review/achievements/:id`, `GET /review/solo-claims?status=&q=`, `POST /review/solo-claims/:id`
- **Leaderboards:** `GET /leaderboard` (unions), `GET /solo-leaderboard` (students)
- **OD requests:** `POST /od` (multipart, field `letter`), `GET /od/mine`, `GET /od/inbox?view=waiting|done` (faculty), `POST /od/:id/decision`, `POST /od/:id/withdraw`, `GET /od/:id/letter`
- **Flyers:** `GET /flyers?before=`, `GET /flyers/shared`, `POST /flyers` (multipart, field `image`), `GET /flyers/:id`, `GET /flyers/:id/image`, `POST/DELETE /flyers/:id/like`, `POST /flyers/:id/comments`, `DELETE /flyers/:id/comments/:commentId`, `POST /flyers/:id/share`, `PATCH /flyers/:id` (author edits the caption, `{ details }`), `DELETE /flyers/:id`
- **Notifications:** `GET /notifications`, `POST /notifications/read`
- **Admin:** `GET /admin/stats`, `GET /admin/reports?status=`, `POST /admin/reports/:id/resolve`, `GET /admin/users?q=&role=&status=`, `POST /admin/users/:id/role`, `POST /admin/users/:id/active`, `GET /admin/activity?q=`, `POST /admin/claims/:id/reopen|withdraw`, `POST /admin/activity/:id/restore-member`

## Database

`db/schema.sql` maps the design document's eight tables (PROGRAMME, STUDENT → `user_account`, COLLAB_GROUP, GROUP_MEMBER, EVENT, EVENT_TEAM, TEAM_GROUP, ACHIEVEMENT) and adds the supporting tables the report diagram leaves out (OTP, interests, links, friends, blocks, reports, join requests, invites, polls, evidence, points ledger, notifications, activity log, the flyer, like, comment and share tables, solo claims with their evidence, and OD requests with the faculty each was sent to). Sessions are kept in a `sessions` table created by the session store.

Columns are sized to the data to save space: emails are `VARCHAR(30)` and roll numbers `VARCHAR(10)` in the 1-byte `ascii` character set, the sign-in code hash is `BINARY(32)`, file types are ENUMs, and `activity_log.id` is `INT UNSIGNED`. `npm run db:setup` upgrades older databases to these types.
