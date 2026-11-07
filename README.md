# Secret Santa / Wichteln

A small family Secret Santa app in English and German.

- **Organiser** enters names, budget (CHF), date and "can't draw each other" rules, and gets
  a share link for the family and a private organiser link.
- **Family members** open the share link, pick their name, set a 4–8 digit PIN and see
  who they're buying for. Coming back later needs the same PIN.
- **Gift hints**: after unlocking, each person can write a hint (ideas, sizes, no-gos). Whoever
  drew them sees it on their reveal page. Hints survive PIN resets and redraws.
- **Organiser page** shows who has looked, resets forgotten/locked PINs (5 wrong tries
  locks a name) and can redraw. It never shows who drew whom.

The draw happens on the server; matches are only ever sent to the person who drew them.

## Run locally

```sh
npm install
npm run dev      # http://localhost:8888 (in-memory data, cleared on restart)
npm test
```

## Deploy to Netlify (free)

Uses Netlify Functions + Netlify Blobs, so there is nothing else to set up.

```sh
npx netlify-cli login
npx netlify-cli deploy --prod     # first run: choose "Create & configure a new project"
```

Or push this folder to GitHub and import it in the Netlify dashboard (no build command;
the settings come from `netlify.toml`).

## Layout

- `public/` – static pages (`index.html` setup, `event.html` family, `admin.html` organiser)
- `lib/api.mjs` – API routes, validation, PIN hashing
- `lib/draw.mjs` – the draw (no self-matches, respects exclusions)
- `netlify/functions/api.mjs` – Netlify entry point, mounted at `/api/*`
- `dev-server.mjs` – local stand-in for Netlify
