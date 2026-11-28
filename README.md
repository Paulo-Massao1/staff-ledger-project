# StaffLedger

StaffLedger is a role-based employee records management application for small and mid-sized organizations. It replaces shared spreadsheets with secure access, structured employee records, and an auditable history of position and salary changes.

## Project status

The repository currently contains the initial project structure. Application development will be divided between Front-End and Back-End work.

## Planned functionality

- Secure sign-up, login, logout, and protected pages
- Employee, HR, and administrator access levels
- Employee profiles and a salary-free employee directory
- Employee record creation, updates, and deactivation
- Department and user account management
- Position and salary change history
- Employee search, filters, and pagination
- Responsive user interface
- REST API operations and server-side validation

## Technology stack

- Next.js and React
- TypeScript
- Tailwind CSS
- Supabase PostgreSQL
- Supabase Auth
- Vercel

## Project structure

```text
src/
  app/                 Next.js routes, layouts, and API route handlers
  components/          Shared user-interface components
  features/            Front-End code organized by business feature
  lib/                 Shared clients, helpers, and configuration
  server/              Back-End business logic and data access
  types/               Shared TypeScript types
supabase/
  migrations/          Database schema migrations
tests/
  unit/                Isolated component and function tests
  integration/         API and database integration tests
  e2e/                 End-to-end user-flow tests
public/                Static assets
```

## Team workflow

The Front-End developer owns pages, responsive layouts, components, forms, client-side validation, and API integration. The Back-End developer owns Supabase, authentication, authorization, API route handlers, business rules, database access, and server-side validation.

Both developers should agree on API request and response formats and shared TypeScript types before implementing dependent features. Work should be completed in feature branches and reviewed through pull requests before merging into `main`.

## Local development

Install the dependencies and start the development server:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser. Supabase environment variable instructions will be added when the Back-End project is configured. Secrets and local environment files must not be committed.

## Academic project

StaffLedger is being developed as a full-stack web development project. The implementation must remain consistent with the approved project proposal and the course requirements.
