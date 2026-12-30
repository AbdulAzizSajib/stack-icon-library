# Design

## Context

See proposal.md for motivation. Facts that shape the approach:

- `lib/auth.ts` declares `role` as a better-auth additional field with `defaultValue: Role.ADMIN` and no `input: false`. Better-auth treats additional fields as client input by default.
- `checkAuth` loads the session and its user from the database on each request, so a role change takes effect on the API immediately. The client's `proxy.ts` reads the role from the access token, which can be stale.
- `getNewToken` copies the role from the old refresh token, but requires a live session row.
- `createAdmin` calls `signUpEmail` with `role` and `contactNumber`; the user model's field is `phone`, so the number is lost.
- The repo has no tests, and the `.env` database holds live data.

## Goals / Non-Goals

**Goals:** close the privilege hole at its source, and reuse existing patterns (`buildQuery`/`buildMeta`, `validateRequest`, server actions with React Query, as in Requests).

**Non-Goals:** new roles, a permissions system, or an audit log.

## Decisions

### Set `defaultValue: USER` and `input: false` on `role`
This covers `/auth/register`, `/api/auth/sign-up/email`, `/api/auth/update-user` and Google in one place. Better-auth applies the default on create and refuses client values. Filtering in `registerUser` alone would leave `/api/auth` open.

### Create admins with better-auth's hasher and one Prisma transaction
With `input: false`, `signUpEmail` can no longer carry a role. `createAdmin` will hash with `(await auth.$context).password.hash`, then create the user (`role: ADMIN`, `emailVerified: true`, `phone`) and its `credential` account (`accountId` = user id) together. Alternative: sign up, then update the role. That can leave a half-made account and sends a verification code nobody can enter. The creating admin vouches for the address.

The endpoint drops `role` from its input and always creates an `ADMIN`. Client and server share the same limits: name 2-50, password 8-128 (better-auth's default range), contact number optional, 11-14 characters.

### Endpoints
| Endpoint | Notes |
|---|---|
| `GET /users` | `page`, `limit` (max 100), `search`, `role`, `verified` |
| `GET /users/stats` | separate, because counts ignore filters |
| `PATCH /users/:id/role` | body `{ role }` |
| `POST /users/:id/revoke-sessions` | returns the number ended |

Queries use an explicit `select` that omits `password`. Last activity is the newest `Session.updatedAt`.

`verified` is parsed from the strings `true` and `false`; `z.coerce.boolean()` would turn `"false"` into `true`.

### Block self role changes
The caller is always an admin, so forbidding self-demotion guarantees that at least one admin remains, except when two admins demote each other at the same moment. That race is accepted.

A role change and the deletion of that user's sessions run in one transaction. Deleting the sessions also stops the refresh flow from reissuing the old role.

### Tests use `node:test` through the installed `tsx`
No new dependency. Tests start the Express app on a random port and insert users and sessions directly. The setup reads `TEST_DATABASE_URL` and refuses to run unless its host is `localhost` or `127.0.0.1`, so live data cannot be touched. PostgreSQL 18 is installed on the development machine.

## Risks / Trade-offs

- [Someone may already have registered as admin] → The database held one user, an `ADMIN`, when this was written. Recheck when deploying.
- [Better-auth's cookie cache can keep `/api/auth` sessions valid after revocation] → App routes use `checkAuth`, which reads the database.
- [A demoted user's access token still opens the admin page shell] → All admin data comes from the API, which rejects them.
- [`USER` accounts are redirected to `/dashboard`, which has no page] → Existing gap, out of scope, but more visible once new accounts are `USER`.

## Migration Plan

Deploy the server first, then the client. No database migration. Rolling back the server restores the privilege hole, so prefer fixing forward.
