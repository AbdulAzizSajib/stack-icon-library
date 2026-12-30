# Tasks

## 1. Overview API

- [x] 1.1 If the server has no `test` script yet, add the setup from task group 1 of `complete-admin-users`; verify a sample test passes against a local database and a remote one is refused
- [x] 1.2 Add the `admin` module with `GET /admin/overview`; verify tests check every figure against seeded data, the 30-day boundary, an empty database and 401/403

## 2. Dashboard page

- [x] 2.1 Add the overview type, endpoint, query key, action and hook; verify `npx tsc --noEmit` passes
- [x] 2.2 Replace the hardcoded figures and activity panels with overview data and the library breakdown; verify the numbers match the API and the SVG and Requests pages
- [x] 2.3 Add the recent icons and pending requests lists with links and empty states, loading thumbnails from `cdnUrl`; verify that no `/svg/<slug>` request is made
- [x] 2.4 Add loading and error states with retry; verify the error state by stopping the server
- [x] 2.5 Remove the categories and tags shortcuts, and link to Users only if it is in the menu; verify that every link on the page opens

## 3. Admin menu

- [x] 3.1 Confirm that `GET /request-svg` filters by status and returns `meta`, or add that first as design.md describes; verify `status=PENDING&limit=1` returns the pending total
- [x] 3.2 Replace the status card with a pending count on the Requests entry; verify it updates after marking a request as added, and that the menu works when the count fails to load
- [x] 3.3 Change the sidebar name to "Stack Symbols"; verify that no "Skill SVG" text remains in the admin area

## 4. Integration check

- [x] 4.1 Run server tests plus type-check and lint for both apps, and check the Dashboard at 375px and 1280px width; verify there are no new errors and that every menu and Dashboard link opens
