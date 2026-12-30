# Contributing

## Request or fix an icon

Icons are stored in the site's database, not in this repository. Use the [request form](https://stacksymbols.vercel.app/#request), or open an issue with:

- the product's name
- a link to its official logo
- the SVG file, if you have it, and where it comes from

Only suggest logos whose terms allow this use.

## Change the code

1. Follow [Run it locally](README.md#run-it-locally).
2. Create a branch and make your change.
3. Check it:

   ```bash
   # Website
   cd skill-svg-client
   pnpm lint
   pnpm build

   # API
   cd skill-svg-server
   pnpm typecheck
   pnpm test
   ```

   The API tests need [a local test database](skill-svg-server/README.md#run-the-tests).

4. Open a pull request that says what changes and why.

Published icon URLs such as `/svg/react,next?w=64&h=64` are used in many READMEs. Changes must not break them.

## Report a security problem

Do not open a public issue. Use **Security → Report a vulnerability** on GitHub.
