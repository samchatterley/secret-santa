# Secret Santa / Wichteln

A small family Secret Santa app in English and German.

- **Accounts** (email + password). At sign-up everyone gets a one-time recovery code; it is the
  only way to reset a forgotten password (no emails are ever sent). Signed-in people get a
  dashboard of every Secret Santa they organise or take part in, and can delete their account.
- **Organiser** (needs an account) enters names, budget and currency, date and "can't draw each
  other" rules, and shares the link (copy, WhatsApp, QR code). The organiser page shows who has
  looked, writes a reminder for the rest, resets or unlinks names, edits details and people
  (adding or removing people redraws, after a warning), copies everything to next year (avoiding
  this year's pairs where possible), redraws and deletes. It never shows who drew whom.
- **Participants** open the link and pick their name: one tap when signed in, or a 4–8 digit PIN
  as a guest (5 wrong tries locks the name; a guest can later move the name to an account).
  They open their present once, leave a gift hint (links are clickable), ask the person they
  drew questions anonymously and answer their own Santa, tick "I've got the present", and add
  the exchange date to their calendar.
- **Site admin**: accounts whose email is in the `ADMIN_EMAILS` environment variable
  (comma-separated) get `/site-admin`: every Secret Santa and account, any organiser page, the
  full draw with hints, and backup download/restore.
- **Limits**: sign-ups and recovery per network, wrong passwords per account *and* network (so
  nobody can lock you out from elsewhere), event creation per account, messages per person.
- English and Züritüütsch, and it can be added to a phone's home screen like an app.

The draw happens on the server; matches are only ever sent to the person who drew them.

## Run locally

```sh
npm install
npm run dev      # http://localhost:8888 (in-memory data, cleared on restart)
ADMIN_EMAILS=you@example.com npm run dev   # same, with you as site admin
npm test         # API tests
npm run test:e2e # browser tests (needs Chrome; set CHROME_PATH if it isn't found)
```

## Deploy to Netlify (free)

Uses Netlify Functions + Netlify Blobs. The only setting is `ADMIN_EMAILS` (Site configuration →
Environment variables), then sign up with that email straight after the first deploy.

```sh
npx netlify-cli login
npx netlify-cli deploy --prod     # first run: choose "Create & configure a new project"
```

Or push this folder to GitHub and import it in the Netlify dashboard (no build command;
the settings come from `netlify.toml`).

## Layout

- `public/` – static pages: `index.html` welcome/dashboard, `new.html` setup, `login.html`,
  `account.html`, `event.html` participants, `admin.html` organiser
- `lib/api.mjs` – API routes, accounts and sessions (HttpOnly cookie), validation, PIN/password hashing
- `lib/draw.mjs` – the draw (no self-matches, respects exclusions)
- `netlify/functions/api.mjs` – Netlify entry point, mounted at `/api/*`
- `dev-server.mjs` – local stand-in for Netlify
- `test/` – API tests; `test/e2e/` – browser tests. GitHub Actions runs both on every push.
