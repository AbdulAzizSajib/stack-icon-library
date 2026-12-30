# Design

## Context

See proposal.md for motivation. The client already sends `page`, `limit`, `status` and `search`, and reads `meta`; only the server side is missing. `usageEvent` and `svg` show the established pattern: a Zod query schema, `buildQuery` and `buildMeta`.

## Goals / Non-Goals

**Goals:** make the existing screen work with the smallest API change.

**Non-Goals:** new request states or changes to the public form.

## Decisions

### Follow the existing list pattern
Add a query schema (`page` default 1, `limit` default 50 and max 100, `status`, `search`) and use `buildQuery` with `searchFields: ["name"]`. Sort by `createdAt`, newest first.

### Get the pending count from the list endpoint
The client requests the list with `status=PENDING&limit=1` and reads `meta.total`. A dedicated count endpoint would add an API for one number. The query key sits under `requestSvg.lists()`, so existing invalidation refreshes it.

### Separate `reopen` route
`PATCH /:id/reopen` mirrors `/:id/mark-added`. A general status update would be more flexible, but there are only two states and the existing route must keep working.

### Match icons per page in one query
After loading a page, the service looks up icons whose title or slug equals any pending name on it, using case-insensitive `equals` conditions joined with `OR`, and attaches `matchingIcon: { slug, title } | null`. For slugs, the name is lowercased and its spaces become hyphens. The existing `generateSvgSlug` is not used, because it turns both "C++" and "C#" into "c" and "Node.js" into "node". Exact matching avoids false suggestions such as "Go" matching "Google". It is a hint: the admin still decides whether to mark the request as added.

### Missing records
Update and delete of an unknown id go through the existing Prisma error handler; the client refreshes the list on any failure.

## Risks / Trade-offs

- [Names that differ in punctuation are not matched, such as "Node.js" and "nodejs"] → The admin can still search the library.
- [Existing callers of `GET /request-svg` now get at most 50 rows by default] → The admin page is the only caller in this repo and already handles paging.

## Migration Plan

Deploy the server, then the client. No database migration, and rollback is a redeploy.
