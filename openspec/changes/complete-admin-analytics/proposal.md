# Proposal

## Why

Every number on the Analytics page is invented, including click-through, retention and bounce rate, which the system does not measure at all. The data underneath is thin too: all 6,799 recorded events (17 April to 30 December 2026) are views, with no copies, referrers or countries. Copying a link, the product's measure of success, is never recorded.

## What Changes

- Record a copy event for each icon when a visitor copies a URL on the public site.
- Record country and referring site where available, without storing IP addresses or full referring URLs.
- Stop counting views caused by this site's own pages, where every thumbnail currently counts as a view.
- Extend the usage summary with a comparison to the previous period, a daily series, and top icons, countries and referrers.
- Rebuild the Analytics page on that data, with 7, 30 and 90 day ranges, and remove every metric that is not measured.

Out of scope: visitor or session tracking, third-party analytics, exports, and correcting past view counts.

## Capabilities

### New Capabilities
- `usage-tracking`: which icon usage is recorded and what is stored about it.
- `usage-analytics`: how an administrator reviews icon usage over time.

### Modified Capabilities

None.

## Impact

- Server: `src/app/module/svg/*`, `src/app/module/usageEvent/*`, and a migration adding an index on `usage_events.createdAt`.
- Client: `admin/analytics/page.tsx` and new `_components`, `SelectedIconsBar.tsx` (which has uncommitted edits today), `types/usage-event.types.ts`, `services/usage-events/*`, `config/queryKeys.ts`.
- API: `POST /svg/:slug/track` also accepts a comma-separated list; `GET /usage-events/summary` gains fields and keeps the existing ones.
- Reporting: recorded views will drop sharply on release, because browsing this site no longer counts.
