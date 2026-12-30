# Stack Symbols

Free tech stack icons for your GitHub README and portfolio. Pick your icons and copy one URL that shows them all.

**[stacksymbols.vercel.app](https://stacksymbols.vercel.app)**

![React, Next.js, Tailwind CSS, TypeScript, Node.js, PostgreSQL and Docker icons](https://stack-symbols.vercel.app/svg/react,next,tailwind,typescript,nodejs,postgresql,docker?w=48&h=48)

## Use the icons

Put the icon names in the URL, separated by commas:

```md
![My tech stack](https://stack-symbols.vercel.app/svg/react,next,tailwind,typescript?w=64&h=64)
```

- Names are listed on the [website](https://stacksymbols.vercel.app). You can also select icons there and press **Copy URL**.
- `w` and `h` set the size of each icon in pixels.
- One URL can hold up to 20 icons.

Is an icon missing? [Request it on the website](https://stacksymbols.vercel.app/#request).

## Run it locally

The website is a Next.js app in [`skill-svg-client`](skill-svg-client). The API is an Express app in [`skill-svg-server`](skill-svg-server).

You need Node.js 22 or later, [pnpm](https://pnpm.io), [Bun](https://bun.sh), a PostgreSQL database and a [Cloudinary](https://cloudinary.com) account.

1. Install the packages:

   ```bash
   git clone https://github.com/AbdulAzizSajib/stack-icon-library.git
   cd stack-icon-library
   npm install
   pnpm --dir skill-svg-server install
   pnpm --dir skill-svg-client install
   ```

2. Copy both example environment files and fill them in:

   ```bash
   cp skill-svg-server/.env.example skill-svg-server/.env
   cp skill-svg-client/.env.example skill-svg-client/.env
   ```

3. Create the database tables:

   ```bash
   cd skill-svg-server
   pnpm prisma generate
   pnpm prisma migrate deploy
   cd ..
   ```

4. Start the website and the API together:

   ```bash
   npm run dev
   ```

The website runs at http://localhost:3000 and the API at http://localhost:5000. A new database has no icons; add them in the admin area at `/admin`. See [the server README](skill-svg-server/README.md#create-an-admin) for how to create an admin.

## Contributing

Bug reports, fixes and new icons are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

The code is available under the [MIT license](LICENSE). Product names and logos belong to their owners; see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
