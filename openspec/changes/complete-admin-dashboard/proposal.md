# Proposal

## Why

The Dashboard is the first page an admin sees, and none of it is real. It claims 12.4k SVGs when the library has 219, lists a moderation queue that does not exist, and links to two missing pages. The admin sidebar repeats the problem with fixed "queued uploads" and "pending reviews" counts on every screen.

## What Changes

- Add one admin API that returns the overview figures.
- Show real totals for icons, views, link copies, pending requests and users.
- Replace the invented moderation queue with the latest icons and pending requests.
- Replace the sidebar's invented status with the real pending request count, or remove the card when nothing is pending.
- Remove links to the missing categories and tags pages, and figures that are not measured, such as storage and response time.
- Use the product name "Stack Symbols" in the admin sidebar, which currently says "Skill SVG".

Out of scope: detailed usage charts (Analytics), an approval workflow for icons, and rebuilding categories or tags.

## Capabilities

### New Capabilities
- `admin-overview`: the summary an administrator sees on entering the admin area, and the status shown in its menu.

### Modified Capabilities

None.

## Impact

- Server: a new `src/app/module/admin` module, registered in `app.ts`.
- Client: `admin/dashboard/page.tsx`, `components/admin/admin-sidebar.tsx`, and new service, hook, types and query key.
- API: new `GET /admin/overview`.
- Database: no schema change.
- Related: the copy figure stays at zero until `complete-admin-analytics` adds copy tracking, and the Users link needs `complete-admin-users`. Implementing this change last is recommended.
