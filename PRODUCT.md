# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary: developers who want to show their tech stack as icons in a GitHub README or portfolio.

Secondary: the site's admin, who adds and manages icons, reviews icon requests, and checks usage analytics.

## Product Purpose

Stack Symbols is a free public library of tech stack SVG icons. A developer finds the icons they need, selects them, and copies one URL that displays all of them. Success means they leave with a working link.

## Positioning

Free to use, with no attribution required.

## Operating Context

- The copied URL is pasted into READMEs and portfolio pages outside this site.
- Visitors can request an icon that is missing from the library.
- The admin area covers icons (upload, paste, bulk paste), requests, users, and analytics.

## Capabilities and Constraints

- The public icon URL format must not change, because existing links depend on it: `/svg/react,next,tailwind?w=64&h=64`.
- The core flow must stay: search, click icons to select them, then Copy URL.
- The client is a Next.js app in `skill-svg-client`; the API is an Express app in `skill-svg-server`.

## Brand Commitments

- The name is "Stack Symbols".
- The site keeps its promise: free to use, no attribution required.

## Evidence on Hand

- The live icon count comes from the API (`meta.total`).
- Example icon sets for frontend, backend, and DevOps roles: `skill-svg-client/src/app/(publicLayout)/_components/howtouse.tsx`.
- No testimonials, customer logos, or press were found in the repository. Do not invent any.

## Product Principles

- Get a developer from search to copied link quickly.
- Never break a link someone has already published.
- Keep the free, no-attribution promise plain and visible.
