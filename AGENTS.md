# Repository Guidelines

## Project Structure & Module Organization
- `src/app/` houses Next.js App Router pages and API routes (route handlers live in `src/app/api/**/route.ts`).
- `src/components/` contains shared React UI components (PascalCase files like `IDCard.tsx`).
- `src/lib/` provides shared utilities (Prisma client, auth helpers).
- `src/types/` stores shared TypeScript types.
- `prisma/` contains the Prisma schema and migrations; `prisma.config.ts` holds config.
- `public/` holds static assets; global styles live in `src/app/globals.css`.

## Build, Test, and Development Commands
- `npm run dev`: start the local Next.js dev server.
- `npm run build`: create the production build.
- `npm run start`: run the production server (after `npm run build`).
- `npm run lint`: run ESLint with the Next.js + TypeScript config.
- `npx prisma migrate dev`: create/update the local SQLite schema during development.

## Coding Style & Naming Conventions
- TypeScript + React (Next.js App Router). Keep formatting consistent with existing files: 2-space indent, semicolons, and double quotes.
- Prefer the `@/` path alias for imports (maps to `src/`).
- App Router files follow Next conventions (`page.tsx`, `layout.tsx`, `route.ts`).
- Components use PascalCase filenames; keep Tailwind utility classes in JSX and avoid ad-hoc CSS outside `globals.css`.

## Testing Guidelines
- No automated test runner is configured yet. Validate changes with `npm run lint` and targeted manual checks.
- If you add tests, follow `*.test.ts(x)` naming and colocate near the feature or under `src/`.

## Commit & Pull Request Guidelines
- Commit messages are short, imperative, and sentence case (e.g., `Add Vercel deployment support`).
- PRs should describe the change, list validation steps (commands run), and include screenshots for UI changes. Link related issues when available.

## Configuration & Data
- Copy `.env.example` to `.env` for local secrets; never commit real credentials.
- Prisma manages the database schema. Local development uses SQLite; production uses Turso and Vercel Blob (see `README.md` for setup).
