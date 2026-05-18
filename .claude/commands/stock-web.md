Edit the Stock Research Terminal web dashboard.

## Context

The user wants to modify the web dashboard: $ARGUMENTS

## Project Structure

The dashboard is a single-page app served by Express.js, managed by PM2:

```
web/
  server.js              ← Express server (API routes, serves static files)
  public/
    index.html           ← The entire dashboard (HTML + CSS + JS in one file)
```

**Data sources the server reads:**
- `data/keywords.json` — keyword research results
- `data/config.json` — niche thresholds
- `prompts/*.md` — saved Midjourney prompt files

**API endpoints (defined in web/server.js):**
- `GET /api/keywords` — returns all keywords
- `GET /api/config` — returns niche thresholds
- `GET /api/prompts` — returns parsed prompt files with metadata

**PM2 process:**
- Name: `stock-dashboard`
- Port: 3456
- Config: `ecosystem.config.cjs` (watches web/, data/, prompts/ for auto-reload)
- URL: http://localhost:3456

## How to Make Changes

1. Read the relevant file(s) before editing
2. Edit `web/public/index.html` for frontend changes (UI, styles, interactions)
3. Edit `web/server.js` for backend/API changes (new endpoints, data processing)
4. After editing, PM2 auto-reloads because it watches the `web/` directory
5. If PM2 doesn't reload automatically, run: `pm2 restart stock-dashboard`
6. Test by checking `pm2 logs stock-dashboard --lines 5 --nostream` for errors

## Design System (CSS variables in index.html)

```
--bg: #0a0a0b          (page background)
--surface: #111113      (card background)
--surface-2: #1a1a1e    (hover/active background)
--border: #2a2a30       (borders)
--text: #e8e6e3         (primary text)
--text-dim: #8a8a8f     (secondary text)
--text-muted: #55555a   (muted text)
--amber: #d4a043        (accent, highlights)
--green: #3dd68c        (high niche, success)
--red: #e05555          (saturated, error)
--blue: #5b9bd5         (medium niche)
--orange: #d4843a       (moderate)
--font-display: 'DM Serif Display'  (headings)
--font-body: 'Outfit'              (body text)
--font-mono: 'JetBrains Mono'      (data, code, badges)
```

## Current Features

- **Keywords tab:** sortable table, niche badges, AI-fit dots, filter bar, Adobe Stock links
- **Prompts tab:** expandable prompt files, copy single/copy all via modal popup
- **Stats bar:** total keywords + breakdown by niche rating
- **Copy modal:** popup with textarea for manual select+copy (no clipboard API needed)

## Rules

- Keep the dark editorial aesthetic
- Use existing CSS variables for colors and fonts
- Test that PM2 restarts without errors after changes
