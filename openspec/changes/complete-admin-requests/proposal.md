# Proposal

## Why

The Requests page has a search box, a status filter and pagination, but none of them work: `GET /request-svg` ignores its query and always returns every request without paging details. An admin also cannot undo a mistaken "Mark added" or remove spam, although anyone can submit a request.

## What Changes

- Make search, status filter and pagination work in the API, so the existing controls take effect.
- Show the total number of matches and how many requests are pending.
- Let an administrator return an added request to pending.
- Let an administrator delete a request after confirming.
- Check whether the library already has a matching icon, and show it beside a pending request.
- Stop showing the internal request ID, and make the table usable on small screens.

Out of scope: notifying requesters (no contact details are collected), counting repeat requests, and rate limiting the public form.

## Capabilities

### New Capabilities
- `icon-request-management`: how an administrator finds, resolves and removes icon requests.

### Modified Capabilities

None.

## Impact

- Server: `src/app/module/requestSvg/*`.
- Client: `admin/requests/_components/*`, `hooks/useRequestSvg.ts`, `services/request-svg/*`, `config/endpoints.ts`, `types/request-svg.types.ts`.
- API: `GET /request-svg` becomes paginated and returns `meta`; new `PATCH /request-svg/:id/reopen` and `DELETE /request-svg/:id`. The public `POST` is unchanged.
- Database: no schema change.
