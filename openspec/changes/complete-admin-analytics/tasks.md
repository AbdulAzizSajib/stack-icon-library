# Tasks

## 1. Tracking on the server

- [x] 1.1 If the server has no `test` script yet, add the setup from task group 1 of `complete-admin-users`; verify a sample test passes against a local database and a remote one is refused
- [x] 1.2 Add `recordUsage` with country, referring hostname and own-page detection; verify unit tests cover a full URL, an invalid or missing referrer, this site's origin and an unknown IP
- [x] 1.3 Use it for single and combined icon delivery; verify tests with a stubbed CDN show external requests recorded, own-page requests not recorded, no stored IP, and the icon still served when recording fails
- [x] 1.4 Accept up to 20 comma-separated slugs on the track route; verify tests cover one, several, repeated, some unknown, all unknown and 21 slugs

## 2. Copy tracking on the public site

- [x] 2.1 Send a tracking request after a successful copy in `SelectedIconsBar`, preserving the uncommitted edits in that file; verify one event per icon, none when clipboard access is refused, and an unchanged confirmation when the API is down

## 3. Summary API

- [x] 3.1 Add the `createdAt` index with a Prisma migration; verify it applies to the local test database and `prisma migrate status` is clean
- [x] 3.2 Extend `/usage-events/summary` with the fields in design.md; verify tests cover previous-period totals, zero-filled days, UTC boundaries, both top lists, unknown values, the range cap and 401/403

## 4. Analytics page

- [x] 4.1 Correct the client types and add a query key and hook; verify `npx tsc --noEmit` passes
- [x] 4.2 Replace the hardcoded page with the range selector, totals and comparisons; verify the numbers match the API and the range survives a reload
- [x] 4.3 Add the daily trend with a date axis, accessible text and the release-date note; verify it is readable with 7 and 90 days
- [x] 4.4 Add the top icon, country and referrer lists and the note explaining views; verify unknown values are shown
- [x] 4.5 Add loading, empty and error states with retry, and remove chart components left unused; verify each state in the browser

## 5. Integration check

- [x] 5.1 Run server tests plus type-check and lint for both apps, then copy a three-icon URL on the public site; verify that Analytics shows three more copies and no added views, and that the page works at 375px and 1280px
