<div align="center">

# ⭐ Secret Santa

**Draw names for your gift exchange, and nobody can peek.**

A bilingual (English / Züritüütsch) Secret Santa web app for families and friend groups:<br>
server-side draws, gift hints, anonymous questions to the person you drew, and a present you only open once.

[![Tests](https://github.com/samchatterley/secret-santa/actions/workflows/test.yml/badge.svg)](https://github.com/samchatterley/secret-santa/actions/workflows/test.yml)
![No framework](https://img.shields.io/badge/framework-none-1a2c5e)
![Node 20+](https://img.shields.io/badge/node-%E2%89%A520-2f6b4f)
![Netlify](https://img.shields.io/badge/hosted%20on-Netlify-b04e29)
![Lighthouse accessibility 100](https://img.shields.io/badge/Lighthouse%20accessibility-100-2f6b4f)

**[Try it → wichtle.netlify.app](https://wichtle.netlify.app/)**

<img src="docs/screenshots/landing-desktop.jpg" alt="Landing page: a starry winter night with fairy lights, snowy hills and a lit cabin, with the headline 'Secret Santa for family and friends'" width="860">

</div>

<table>
  <tr>
    <td align="center" width="25%"><img src="docs/screenshots/present-closed.jpg" alt="A wrapped present with a 'Tap to open' gift tag" width="200"><br><sub><b>Tap to open</b></sub></td>
    <td align="center" width="25%"><img src="docs/screenshots/present-open.jpg" alt="The present flips into a postcard naming who you're buying for, with their handwritten gift hint" width="200"><br><sub><b>…it's a postcard</b></sub></td>
    <td align="center" width="25%"><img src="docs/screenshots/dashboard.jpg" alt="Dashboard listing two Secret Santas with roles, countdown and budget" width="200"><br><sub><b>Every group in one place</b></sub></td>
    <td align="center" width="25%"><img src="docs/screenshots/pick-name-zh.jpg" alt="The name picker in Zurich Swiss German: 'Wer bisch du?'" width="200"><br><sub><b>Wer bisch du?</b></sub></td>
  </tr>
</table>

## Why I built it

I run my family's Secret Santa. This year my uncle flatly refused to use "some random app" to draw names, and no amount of reassurance about the free sites changed his mind. So I vibe coded our own.

It had to win over the toughest audience at the dinner table. That meant no ads, no tracking and no third-party anything. Relatives who'd never make an account still had to be able to use it, and everyone had to be able to come back in December to check who they got and what that person wants. It runs my friends' Secret Santa too, each group in its own currency, with the family's in Swiss German.

The rule I designed everything around: **only the person who drew a name can ever see it.** That rules out the organiser, and it rules out the page before you've opened your present.

## Features

### 🎁 For everyone taking part
- **Join with one tap**, or with no account at all: guests pick their name and set a 4–8 digit PIN.
- **Open your present once.** It's wrapping paper with a bow, and it flips over into a postcard with a stamp and postmark. It stays open on every device afterwards. Nothing on the page names the person you drew until you open it.
- **Gift hints**, written in a handwriting font on ruled lines, with clickable shop links.
- **Anonymous questions.** Ask the person you drew "What size are you?" and they can reply without finding out who's asking. New messages turn up while the page is open, without reloading.
- **"I've got the present"**, a private tick box, plus **add to calendar** (.ics) for the exchange date.
- **A Christmas countdown**: "48 sleeps until Christmas", or in Swiss German, "No 48 Mal schlafe bis Wiehnacht".
- **Works without signal.** Once you've opened your present, "who did I get?" still works in a shop basement. The pages are kept on the device by a service worker, and signed-in people get a saved copy of their match, which is removed when they sign out.
- **After the exchange**: send your Santa a thank-you (still without learning who they are), and see past years on your dashboard: "2025: You bought for Dad".

### 🧑‍🎄 For organisers
- **Set up in a minute**: names, budget in 15 currencies, a date, a message, and "can't draw each other" rules for couples or people who live together.
- **Share** by copying the link, the phone's share sheet, a ready-written WhatsApp invite, or a **QR code** to show at dinner.
- **A progress page** that shows who has looked and who still needs a nudge, plus a gift-hint tracker ("3 of 5 have left a hint") with a reminder for just the people missing one. It **never shows the draw**, so the organiser can take part too.
- **Gift ideas (opt-in).** Switch them on and each Santa gets a "Find gift ideas" button. Claude searches online shops in the group's country, using the hint and the budget, and suggests 3 to 5 real products. For Switzerland it searches only Swiss shops such as Galaxus, Manor and Jumbo, and it answers in Züritüütsch if that's your language.
- **The big reveal.** When the presents are open, one button shows everyone who had whom (behind a "Show" button, so nobody sees it by accident). It can be hidden again.
- **Edit afterwards.** Rename people or change the date freely. Adding or removing someone triggers a new draw, but only after a warning that explains what will change.
- **Same again next year**: one click copies the group to next year, and the new draw avoids this year's pairs.
- Reset forgotten PINs, redraw, or delete.

### 🔑 For the site owner
- A site admin page listing every group and account, the full draw (behind a spoiler-warning button), and **backup and restore** as a single JSON file.

## Design

The look is a winter night outside and cream postcards on the table. It was inspired by the mood of Riven's [*Take Me To Christmas*](https://www.awwwards.com/sites/take-me-to-christmas), and every illustration is my own CSS and SVG.

- **Scene**: a starry sky, falling snow at two depths, fairy lights that twinkle in alternating sets, and pine trees with a cabin whose windows glow. All of it is CSS gradients and inline SVG, with no image files.
- **Postcards**: paper cards with candy-cane airmail edges. The stamp's perforated edge is a tiled radial gradient, and the postmark shows the exchange date.
- **Type**: *Instrument Serif* for display, *Inter Tight* for UI and *Caveat* for handwritten hints. The fonts are self-hosted, so no visitor data goes to Google.
- **No emoji in the UI.** Status dots, small caps labels and real typography do that work instead.
- **Accessibility**: works at phone width, has keyboard focus styles and screen-reader labels, and `prefers-reduced-motion` turns off the snow, twinkling and the card flip animation.

<table>
  <tr>
    <td align="center" width="33%"><img src="docs/screenshots/reveal-full.jpg" alt="Full reveal page with hint, anonymous question thread and your own hint" width="250"><br><sub>Hints and anonymous questions</sub></td>
    <td align="center" width="33%"><img src="docs/screenshots/organiser.jpg" alt="Organiser page with progress, share box, reminder and next-year copy" width="250"><br><sub>Organiser page</sub></td>
    <td align="center" width="33%"><img src="docs/screenshots/share-qr.jpg" alt="Share box with WhatsApp button and a QR code" width="250"><br><sub>Share with a QR code</sub></td>
  </tr>
</table>

## How it works

```mermaid
flowchart LR
  B["Browser<br/>vanilla JS modules"] -- "fetch /api/*<br/>(HttpOnly session cookie)" --> F["Netlify Function<br/>lib/api.mjs"]
  F --> D["draw.mjs<br/>constraint solver"]
  F <--> S[("Netlify Blobs<br/>key/value store")]
```

- **No framework and no build step.** The front end is plain ES modules with a tiny `h()` DOM helper. The server is one Netlify Function that routes `/api/*`. The only runtime dependency is `@netlify/blobs`.
- **The draw happens on the server.** Each giver needs a receiver: never themselves, never someone they're excluded from, and each person received exactly once. `lib/draw.mjs` solves this by backtracking with the most-constrained givers first and randomised order, and says clearly when the rules make a draw impossible. "Avoid last year's pairs" is a *soft* rule: it's applied when possible and dropped when it would make the draw fail.
- **Matches only ever travel to the person who drew them.** The public event endpoint returns names and whether each name has been claimed. The organiser endpoint adds status, but never assignments.
- **Storage** is a small key/value layout in Netlify Blobs: `events/…`, `claims/{event}/{person}`, `wishes/…`, `messages/…`, `thanks/…`, `users/…`, `emails/{sha256}`, `sessions/{user}/{sha256}`, `memberships/{user}/{event}`. Hints and messages live apart from claims, so a PIN reset doesn't wipe them. Things like "opened" and "bought" are timestamps compared against the draw's `drawnAt`, so a redraw resets them without a migration.

### Gift ideas: keeping AI suggestions honest
- **One request, with search built in.** Claude's server-side web search is located in the group's country, limited to a list of local shops where one exists (Switzerland, Germany, the UK), and capped at 4 searches. The answer comes back through a strict `suggest_gifts` tool, so the shape is guaranteed. The whole thing fits inside Netlify's 60-second function limit.
- **No made-up links.** A suggestion only reaches the page if its link appeared in the search results (and, with a shop list, is on one of those shops). Anything else is dropped on the server.
- **Only what's needed is sent:** the hint, budget, currency, country and language. No names and no emails. The hint is fenced off in the prompt as data, not instructions.
- **Cost control.** Results are saved per hint, so pressing again is free. There are 3 searches per Santa per day, and a monthly cap for the whole site (`IDEAS_MONTHLY_CAP`, default 200). It's off for every group until the organiser switches it on, and invisible unless the site has an API key.

### Security and privacy decisions
- Passwords, PINs and recovery codes are hashed with **scrypt** and a per-item salt, and compared in constant time.
- **No emails, ever.** A forgotten password is recovered with a one-time recovery code shown at sign-up. That means no email provider and no domain verification, and nothing to phish with.
- Sessions use an **HttpOnly, SameSite=Lax** cookie, plus a same-origin check on every write.
- **Rate limits**: sign-ups and password recovery per network, and wrong passwords counted per account *and* network, so nobody can lock you out of your account from their own connection. Event creation and messages are limited too. 5 wrong PINs lock a name until the organiser resets it.
- Security headers, `noindex` on every page, and no tracking, ads or analytics. There's a plain-language [privacy page](public/privacy.js), and people can delete their own account and everything tied to it.

## Testing

```sh
npm run typecheck  # TypeScript checks the plain JavaScript via JSDoc (no build step)
npm test           # 43 API and unit tests: draw, accounts, edits, messages, reveal, thank-yous, gift ideas, limits, backups, offline cache
npm run test:e2e   # 19 browser tests in headless Chrome (puppeteer-core)
npm run test:a11y  # Lighthouse accessibility audit of 10 pages, English and Züritüütsch; fails below 100
```

The browser tests start the real dev server on a free port and play out whole journeys with separate browser profiles acting as separate people. For example, a Santa asks a question and the recipient sees it arrive mid-sentence without losing what they're typing, nothing on the page names the person you drew until the present is opened, and a signed-in person can still see their match with the network switched off. **GitHub Actions** runs all four on every push.

The accessibility audit earned its place straight away: it caught orange buttons just under the 4.5:1 contrast minimum, and a present whose hidden back side a screen reader could have read out early. That would have been a spoiler.

## Run it yourself

```sh
npm install
npm run dev                                # http://localhost:8888, in-memory data
ADMIN_EMAILS=you@example.com npm run dev   # same, with you as site admin
IDEAS_FAKE=1 npm run dev                   # gift ideas with canned results, no API key needed
```

The tests never call the real search: the gift-idea tests use a fake Anthropic client, and the browser tests use canned ideas.

**Deploy to Netlify (free):** import the repo in the Netlify dashboard. There's no build command, and `netlify.toml` covers the rest. Data storage (Netlify Blobs) needs no setup. Then:
1. Under **Site configuration → Environment variables**, set `ADMIN_EMAILS` to your email (comma-separate several), and redeploy.
2. Sign up with that email straight away.
3. Optional, for gift ideas: set `ANTHROPIC_API_KEY` (from the [Claude Console](https://console.anthropic.com)) and, if you like, `IDEAS_MONTHLY_CAP`. Each search costs roughly $0.15 to $0.25.

## Project layout

```
lib/api.mjs                 API: routing, accounts and sessions, events, messages, limits, backups
lib/draw.mjs                the draw (constraint solver)
lib/ideas.mjs               gift ideas: Claude + web search, local shops, link checking
netlify/functions/api.mjs   Netlify entry point, mounted at /api/*
public/                     pages and scripts: home/dashboard, new (set up or edit), event (participants),
                            admin (organiser), login, account, site-admin, privacy
public/app.js               shared helpers + all 310 strings in English and Züritüütsch
public/style.css            the whole look (scene, postcards, present)
public/sw.js                service worker: network first, cached copy when offline
dev-server.mjs              local stand-in for Netlify (same routes, in-memory store)
test/                       API tests · test/e2e/ browser tests · test/a11y.mjs Lighthouse audit
```

## What I'd do next

- A native-speaker pass on the Züritüütsch, since Swiss German has no standard spelling.
- A custom domain.
