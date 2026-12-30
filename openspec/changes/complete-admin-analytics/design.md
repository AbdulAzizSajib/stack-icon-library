# Design

## Context

See proposal.md for motivation. Facts that shape the approach:

- `GET /usage-events/summary` exists with totals, a breakdown and top icons, but no screen calls it, and the client's `IUsageSummary` type does not match its response.
- `POST /svg/:slug/track` and a client hook exist, but nothing calls them.
- `UsageEvent` already has `referrer`, `country`, `ip` and `userAgent` columns; all but `userAgent` were confirmed empty.
- The visitor country comes from the `x-vercel-ip-country` header, which only Vercel sets. `geoip-lite` was removed for production.
- Icons are served with a one-year cache header. GitHub also loads README images through its own proxy, so views undercount displays, and the proxy's country and referrer are not the reader's.
- View writes are started with `void Promise.all(...)`, so a failed write becomes an unhandled rejection.

## Goals / Non-Goals

**Goals:** trustworthy figures from existing tables, without slowing icon delivery.

**Non-Goals:** estimating unique people, or changing cache headers.

## Decisions

### Track copies directly from the browser
After a successful clipboard write, `SelectedIconsBar` sends `fetch(..., { keepalive: true })` to the API and ignores the outcome. The existing server action would make every event appear to come from the Next.js server, losing the country. The site's origin is already allowed by CORS.

### Accept a comma-separated list on the existing track route
`/svg/react,next/track` mirrors the public URL format, with the same limit of 20 icons. Unknown slugs are skipped, and the response is 404 only if none exist. Events use `createMany` and counts use `updateMany`, in one transaction. Repeated slugs count once.

### Detect own pages by referrer origin
A request whose `Referer` origin equals `FRONTEND_URL`, or a localhost origin outside production, is not recorded. Browsers send at least the origin by default. This covers public and admin pages without touching each image. Switching the public thumbnails to CDN URLs would also work, but any new page could bring the problem back.

### One helper records usage
A `recordUsage` helper derives the country and referring hostname, writes the events and catches and logs errors. Single and combined icon delivery both use it, without waiting. On serverless hosting, work left after a response can be cut off; this risk exists today and is accepted rather than delaying every icon.

### Extend the summary endpoint
Add `previous`, `daily`, `topViewed`, `topCopied`, `countries` and `referrers`, each including an unknown count where relevant. Existing fields stay. The daily series needs `date_trunc` through a parameterized `$queryRaw`, because Prisma cannot group by day; missing days are filled in code. If `from` is absent, the default is 30 days, and ranges are capped at 366 days.

This changes the result of calls without a range, which today cover all time. No caller exists in this repo.

### Index `createdAt`
The current index starts with `svgFileId` and does not help range queries. Add `@@index([createdAt])`.

### Reuse the existing chart style
Build the trend as SVG, as `LineSparkChart` does, with a date axis and readable values for up to 90 points. The current component prints a card per point, which does not scale. No chart library is added.

## Risks / Trade-offs

- [Views drop at release and look like lost traffic] → Note the release date beside the chart while the range includes earlier days.
- [Public tracking can be spammed, as it can today] → Treat copies as indicative. Rate limiting is a separate change.
- [Past views include site browsing] → They cannot be separated, because no referrer was stored. They are kept unchanged.

## Migration Plan

1. Apply the index migration to whichever database the deployment uses.
2. Deploy the server, then the client.
3. Record the release date used by the chart note.

To roll back, redeploy; the index can stay.
