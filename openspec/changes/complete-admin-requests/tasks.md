# Tasks

## 1. API

- [x] 1.1 If the server has no `test` script yet, add the setup from task group 1 of `complete-admin-users`; verify a sample test passes against a local database and a remote one is refused
- [x] 1.2 Add query validation, search, status filter and pagination to `GET /request-svg`; verify tests cover each filter, both combined, `meta`, invalid input and 401/403
- [x] 1.3 Add `PATCH /request-svg/:id/reopen`; verify tests cover success, an unknown id and a non-admin caller
- [x] 1.4 Add `DELETE /request-svg/:id`; verify tests cover success, an unknown id and a non-admin caller
- [x] 1.5 Attach `matchingIcon` to pending requests; verify tests cover a title match, a slug match, different case, "Go" not matching "Google", and "C++" not matching "C"

## 2. Requests page

- [x] 2.1 Add types, endpoints, actions and hooks for reopen, delete and the pending count; verify `npx tsc --noEmit` passes
- [x] 2.2 Show total matches and the pending count; verify that search, filter and paging change the list and that the pending count ignores them
- [x] 2.3 Add Reopen, and Delete with inline confirmation, refreshing the list on success and failure; verify each in the browser, including a request already deleted in another tab
- [x] 2.4 Show the matching icon with a link to `/admin/svg?search=<slug>`, and remove the request ID; verify the link opens the filtered library
- [x] 2.5 Adapt the row layout for small screens; verify that name, status and actions are usable at 375px
- [x] 2.6 Send this page's messages through the mounted `react-hot-toast` container, because `sonner` has none and its messages never appear; verify that success and error messages are visible

## 3. Integration check

- [x] 3.1 Run server tests plus type-check and lint for both apps, then submit a request from the public page, mark it added, reopen it and delete it; verify each step in the admin list
