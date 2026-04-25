# Retro Room

Retro Room is a playful Scrum retrospective prototype inspired by social 2D spaces. Teams can move around as avatars, write sticky notes, vote, manage timers, pick background music, and export action items after the retro.

## Requirements

- Node.js 20 or newer
- npm

## Getting Started

Install dependencies:

```bash
npm install
```

Start the local development server:

```bash
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`.

## Available Scripts

- `npm run dev` starts the Vite dev server.
- `npm run build` type-checks and builds the app for production.
- `npm run typecheck` runs TypeScript checks.
- `npm run preview` previews the production build locally.

## Project Structure

- `src/App.tsx` contains the current MVP experience.
- `src/styles.css` contains the room, board, and UI styling.
- `docs/product-architecture-plan.md` captures the product and architecture plan.
- `.cursor/rules/` contains project-specific Cursor rules.
- `.cursor/skills/` contains project-specific Cursor skills for future work.

## Notes

The current MVP simulates realtime presence locally. The architecture plan keeps durable retro data separate from ephemeral avatar movement so the app can later connect to Supabase Realtime without writing every movement update to the database.
