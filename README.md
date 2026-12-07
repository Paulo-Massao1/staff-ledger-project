# StaffLedger

StaffLedger is an internal employee records application for HR staff and administrators. It replaces shared spreadsheets with structured employee records, controlled access, and an auditable history of position and salary changes.

Employees are records managed by the application. They do not receive accounts and cannot sign in.

## Access model

- **HR staff** can sign in and manage employee records, view departments, and review position and salary history.
- **Administrators** have HR access and can also manage restricted resources such as departments.
- **Employees** do not have application accounts or access.

All protected access must be verified on the server. The Supabase service key is used only by server-side code and must never be exposed to the browser.

## Current functionality

- Supabase email and password authentication
- Protected application pages and API routes
- HR and administrator authorization
- Employee directory with search, filters, and pagination
- Employee creation, profile viewing, updates, and deactivation
- Department listing and administrator-only management
- Position and salary change history
- Workforce dashboard summaries
- Responsive user interface
- Server-side request validation and API error handling

The backend APIs are available on `main`. Frontend API integration is being reviewed in a separate branch. Reproducible Supabase database migrations are still pending.

## Technology stack

- Next.js 16 and React 19
- TypeScript
- Tailwind CSS
- Supabase PostgreSQL and Supabase Auth
- Zod validation
- Vercel

## Project structure

```text
src/
  app/                 Pages and REST API route handlers
  components/          Shared user-interface components
  features/            Frontend code organized by business feature
  lib/                 API and Supabase clients
  server/              Authorization, validation, and data services
  types/               Shared API types
supabase/
  migrations/          Reproducible database migrations (pending)
tests/
  unit/                Backend authorization and validation tests
public/                Static assets
```

## Local development

Install the dependencies:

```bash
npm install
```

Create a `.env.local` file with the Supabase project values:

```env
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
SUPABASE_SECRET_KEY=your-secret-server-key
```

`SUPABASE_SECRET_KEY` must remain server-side. Never prefix it with `NEXT_PUBLIC_` or commit `.env.local`.

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Signed-out visitors are directed to the login page.

## Quality checks

```bash
npm run format:check
npm run lint
npm run build
node --test tests/unit/*.test.cjs
```

## Team responsibilities

- **Frontend:** pages, responsive layouts, components, forms, client-side validation, and API integration.
- **Backend:** Supabase configuration, database migrations, authentication, authorization, API routes, business rules, database access, and server-side validation.

Changes to shared API contracts should be coordinated before dependent frontend or backend code is merged.

## Academic project

StaffLedger is being developed as a full-stack web development project and must remain consistent with the approved project scope and course requirements.
