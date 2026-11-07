# Secret Santa / Wichteln

A small family Secret Santa app in English and German.

- **Accounts** (email + password). At sign-up everyone gets a one-time recovery code; it is the
  only way to reset a forgotten password (no emails are ever sent). Signed-in people get a
  dashboard listing every Secret Santa they organise or take part in.
- **Organiser** (needs an account) enters names, budget and currency, date and "can't draw each
  other" rules, and gets a link to share. The organiser page lives on their dashboard: who has
  looked, reset/unlink names, redraw, delete. It never shows who drew whom.
- **Participants** open the share link and pick their name. Signed in, they join with one tap.
  Without an account they set a 4–8 digit PIN (5 wrong tries locks the name) and can later move
  that name to an account.
- **Gift hints**: each person can write a hint (ideas, sizes, no-gos). Whoever drew them sees it
  on their reveal page. Hints survive resets and redraws.

- **Site admin**: accounts whose email is listed in the `ADMIN_EMAILS` environment variable
  (comma-separated) get a "Site admin" page at `/site-admin` listing every Secret Santa and account,
  can open any organiser page, and can reveal the full draw with everyone's hints.

The draw happens on the server; matches are only ever sent to the person who drew them.

## Run locally

```sh
npm install
npm run dev      # http://localhost:8888 (in-memory data, cleared on restart)
ADMIN_EMAILS=you@example.com npm run dev   # same, with you as site admin
npm test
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
