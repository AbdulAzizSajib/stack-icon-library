# Proposal

## Why

The SVG menu is the most complete admin page, but the API behind it is open. Anyone can upload or bulk-paste icons without signing in, any signed-in user can edit or delete any icon, and private icons appear in the public list. The page also misleads the admin: tags look saved but are discarded, failed bulk items vanish with the panel, and each thumbnail adds a view to the icon it shows.

## What Changes

- **BREAKING**: uploading, bulk-pasting, editing and deleting icons require an administrator.
- **BREAKING**: only administrators can list icons that are not public.
- Existing icon URLs keep working exactly as they do now, whatever the icon's visibility.
- Remove tag inputs and the unused single-paste panel. The tags and categories tables were dropped in an earlier migration, and `/svg/paste` does not exist.
- Keep failed bulk-paste items on screen with their reasons, and enforce the 50-item limit before sending.
- Use the real 2 MB size limit in the upload form, which currently promises 5 MB.
- Show size, views, copies and date added; add sorting and a copy-URL action.
- Show thumbnails without counting them as views.
- Warn before deletion that published links using the icon will break.

Out of scope: rebuilding tags or categories, replacing an existing icon's artwork, bulk edit or delete, and changing who can open a private icon's URL.

## Capabilities

### New Capabilities
- `svg-access-control`: who may add, change, remove and list icons.
- `svg-library-management`: how an administrator adds, finds and maintains icons.

### Modified Capabilities

None.

## Impact

- Server: `src/app/module/svg/*`, a new optional-auth middleware.
- Client: `admin/svg/_components/*`, `types/svg.types.ts`, `zod/svg.validation.ts`, `hooks/useSvg.ts`, `config/constants.ts`, `config/endpoints.ts`, `services/svg/*`.
- Database: no schema change.
- Any script that uploads without an admin session will stop working.
