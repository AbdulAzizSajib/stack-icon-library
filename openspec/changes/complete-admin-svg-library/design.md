# Design

## Context

See proposal.md for motivation. Facts that shape the approach:

- `svg.router.ts` has no `checkAuth` on `/upload` and `/paste-bulk`, and allows `Role.USER` on `PATCH` and `DELETE` with no ownership check. Icons are not linked to an uploader, so ownership cannot be checked.
- `GET /svg` serves both the public catalog and the admin table. The client's server actions already forward cookies.
- `AdminSvgRow` falls back to `/svg/<slug>` for thumbnails because the client expects `rawUrl`, while the API returns `cdnUrl`. That route records a view.
- Bulk results use `error` on the server and `message` in the client type.
- The validator allows 2 MB; multer and the client allow 5 MB.

## Goals / Non-Goals

**Goals:** secure the existing routes without changing their URLs, and make the page report the truth.

**Non-Goals:** user-owned icons, or any change to `serveSvgIcon`.

## Decisions

### Admin-only writes
`PRODUCT.md` says the admin adds and manages icons, so the four write routes use `checkAuth(Role.ADMIN)`, placed before multer so that rejected uploads are not read into memory.

### One list endpoint with optional authentication
An `optionalAuth` middleware sets `req.user` when a valid session exists and otherwise continues. The list service forces `visibility: PUBLIC` unless the caller is an admin, overriding the query. A separate admin list route was considered, but would duplicate the query, client action and hook. Session lookup is extracted from `checkAuth` so both share it.

Only a missing or invalid session counts as anonymous. A database failure still returns an error, rather than quietly showing an admin a partial list.

### Leave private icon URLs reachable
Blocking them would break published links, which `PRODUCT.md` forbids. In the admin form, describe `PRIVATE` as "hidden from the catalog; existing links still work" so the label does not promise more.

### Thumbnails use `cdnUrl`
This avoids counting views and skips a round trip through the API. The client's `ISvg` type is corrected to match the API. The public `SvgCard` is left alone here; `complete-admin-analytics` handles views from the public site.

### Bulk paste keeps failures by index
Results carry the submitted `index`. The form removes successful items and attaches each `error` to the matching one. The panel closes only when everything succeeds.

The server runs up to 50 uploads at once, and two items with the same title can compete for one slug. The loser fails on the unique constraint and now appears as a failed item that can be resubmitted.

## Risks / Trade-offs

- [An unknown client relies on open uploads] → None exists in this repo. Call it out in the release notes.
- [The public list gains a session lookup] → It runs only when a session cookie is present.
- [Admins lose the tag inputs] → The values were never saved, so no data is lost.

## Migration Plan

Deploy the server and client in either order: the admin client already sends its session cookie. Rollback is a redeploy, which reopens the write routes.
