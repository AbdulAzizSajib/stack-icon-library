# Tasks

## 1. Test setup

- [x] 1.1 Add a server `test` script using `node:test` through `tsx`, with a helper that starts the app, creates users and sessions, and refuses a non-local `TEST_DATABASE_URL`; verify a sample health-check test passes and a remote URL is refused
- [x] 1.2 Document in the server README how to create the local test database, apply migrations and run tests; verify the commands work as written

## 2. Close the role hole

- [x] 2.1 Set `role` to default `USER` with `input: false` in `lib/auth.ts`; verify tests show `/auth/register` creates a `USER`, and that sign-up and profile update cannot set `ADMIN`
- [x] 2.2 Rewrite `createAdmin` and its validation as described in design.md; verify tests cover immediate sign-in, saved contact number, duplicate email and a non-admin caller

## 3. User management API

- [x] 3.1 Add `GET /users` with search, filters and pagination; verify tests cover combined filters, `verified=false`, 401/403, and the absence of credential fields
- [x] 3.2 Add `GET /users/stats`; verify a test checks the counts against seeded users
- [x] 3.3 Add `PATCH /users/:id/role`; verify tests cover promotion, demotion ending sessions, self-change rejection and an unknown id
- [x] 3.4 Add `POST /users/:id/revoke-sessions`; verify a test shows a revoked session gets 401

## 4. Users page

- [x] 4.1 Add client types, endpoints, query keys, server actions and hooks, and align `createAdminZodSchema`; verify `npx tsc --noEmit` passes
- [x] 4.2 Replace the hardcoded page with live counts, filters, table and pagination, including loading, empty and error states; verify in the browser that the numbers match the API
- [x] 4.3 Add role change and session revocation with inline confirmation, disabled on the admin's own row; verify both work and refresh the list
- [x] 4.4 Add the create-admin form with field errors; verify the created admin can sign in
- [x] 4.5 Restore the Users menu entry; verify it opens the page and shows as active

## 5. Integration check

- [x] 5.1 Run server tests plus type-check and lint for both apps, and check the page at 375px and 1280px width; verify there are no new errors and no page-level horizontal scroll
