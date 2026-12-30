# Proposal

## Why

Anyone who registers is made an administrator: the account `role` field defaults to `ADMIN` and accepts client input, and `POST /auth/register` and `/api/auth` sign-up are both public. Separately, the Users admin page shows invented people and numbers and is commented out of the menu, so an admin cannot see who has access, let alone correct it.

## What Changes

- **BREAKING**: self-registered accounts (email or Google) get the `USER` role. A role sent by the client is never honoured.
- Fix admin creation. Client and server validation disagree today, the server accepts an `OWNER` role that the database does not have, and a created admin cannot sign in because no email verification page exists.
- Add admin APIs to list users, read user counts, change a role, and sign a user out everywhere.
- Replace the hardcoded Users page with live data: search, role and verification filters, pagination, role changes, session revocation, and a create-admin form.
- Restore "Users" to the admin menu.
- Add the server's first automated tests, run against a disposable database.

Out of scope: deleting or suspending users, editing another user's profile, and building the missing register, verify-email, forgot-password and reset-password pages.

## Capabilities

### New Capabilities
- `account-roles`: how an account gets its role and who may grant administrator access.
- `admin-user-management`: how an administrator finds users and manages their access.

### Modified Capabilities

None.

## Impact

- Server: `src/app/lib/auth.ts`, `src/app/module/user/*`, new test setup in `package.json`.
- Client: `admin/users/page.tsx` and new `_components`, `components/admin/admin-sidebar.tsx`, `services/users/*`, `config/endpoints.ts`, `config/queryKeys.ts`, `zod/user.validation.ts`, `types/user.types.ts`.
- API: new `GET /users`, `GET /users/stats`, `PATCH /users/:id/role`, `POST /users/:id/revoke-sessions`; changed `POST /users/create-admin`.
- Database: no schema change. Existing accounts keep their role.
