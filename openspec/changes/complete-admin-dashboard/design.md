# Design

## Context

See proposal.md for motivation. The Dashboard is a static server component and the sidebar is a client component used by every admin page. The other admin pages prefetch on the server and read through React Query.

## Goals / Non-Goals

**Goals:** one request for the whole Dashboard, and figures that agree with the detail pages.

**Non-Goals:** live updates, caching, or charts.

## Decisions

### A single `GET /admin/overview`
It returns icon totals by visibility, icons added in 30 days, views and link copies in 30 days, pending requests, user total, five recent icons and five pending requests, using parallel Prisma queries. Building the page from existing list endpoints would need at least five calls, and the user total has no endpoint until `complete-admin-users` is done. A separate module keeps this change independent of the others.

Views and copies come from `usage_events` over a rolling 30 days, the same definition as the Analytics default range, so the two pages agree. The all-time counters on each icon are not used.

### The sidebar reads the pending count from the request list
It asks for `status=PENDING&limit=1` and reads `meta.total`, under the `requestSvg.lists()` query key, so resolving a request refreshes it automatically. This depends on the server-side filter from `complete-admin-requests`. The two orders of work are handled as follows:

- If that change is already done, reuse its pending-count hook.
- If not, implement tasks 1.2 and 2.1 of that change first, limited to the pending count.

Using the overview for the sidebar was rejected, because it would run every overview query on every admin page.

### Put the count on the Requests menu entry
A badge on the entry replaces the status card, which has no other real content.

### Link to Users only when it is in the menu
The Users page shows invented data until `complete-admin-users` is done, so the Dashboard links to it only after that.

## Risks / Trade-offs

- [Counting events gets slower as the table grows] → With about 6,800 rows this is negligible, and `complete-admin-analytics` adds a `createdAt` index.
- [View figures drop when own-page views stop being counted] → Explained on the Analytics page, which the figure links to.

## Migration Plan

Deploy the server, then the client. No database migration, and rollback is a redeploy.
