# Tasks

## 1. Secure the API

- [x] 1.1 If the server has no `test` script yet, add the setup from task group 1 of `complete-admin-users`; verify a sample test passes against a local database and a remote one is refused
- [x] 1.2 Require an administrator on upload, bulk-paste, edit and delete; verify tests show 401 for visitors, 403 for a `USER`, and that an administrator passes authorization
- [x] 1.3 Add `optionalAuth` and restrict non-admin lists to public icons; verify tests cover no filter, `visibility=PRIVATE`, totals, an expired session and an administrator
- [x] 1.4 Add a regression test for single and combined icon URLs, including a private icon, with the CDN fetch stubbed; verify it passes with `serveSvgIcon` unchanged

## 2. Align the client with the API

- [x] 2.1 Correct `ISvg`, the list query and the bulk result types, and remove tag, category and single-paste code used only by the SVG screens; verify `npx tsc --noEmit` passes and no import is left dangling
- [x] 2.2 Set the client limit to 2 MB and state it in the upload form; verify a 3 MB file is refused before sending

## 3. Improve the page

- [x] 3.1 Load thumbnails from `cdnUrl`; verify that opening the library makes no `/svg/<slug>` request
- [x] 3.2 Show size, views, copies, date added and total matches; verify the values match the API response
- [x] 3.3 Add sorting stored in the URL; verify that order holds across pages and after reload
- [x] 3.4 Remove the tag input from the edit row and explain what each visibility means; verify title and visibility changes persist
- [x] 3.5 Add the copy-URL action with success and failure messages; verify the copied URL opens the icon
- [x] 3.6 Reword the delete confirmation to name the icon and warn about published links; verify that cancelling makes no request
- [x] 3.7 Keep failed bulk items with their reasons and cap the form at 50; verify with a mix of valid and invalid items
- [x] 3.8 Send this page's messages through the mounted `react-hot-toast` container, because `sonner` has none and its messages never appear; verify that save, delete and upload messages are visible

## 4. Integration check

- [x] 4.1 Run server tests plus type-check and lint for both apps, then check the admin page at 375px and 1280px and the public catalog while signed out; verify that browsing, selecting and copying still work
