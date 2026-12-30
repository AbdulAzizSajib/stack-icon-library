# Stack Symbols API

Serves the icons and manages the library, icon requests, users and usage analytics. Built with Express, Prisma, PostgreSQL, Better Auth and Cloudinary.

To set it up, see [the main README](../README.md#run-it-locally). `.env.example` describes the environment variables. All of them are required except `TEST_DATABASE_URL` and `PORT`.

## Create an admin

Register an account with `POST /auth/register`, then set its role in the database:

```sql
UPDATE users SET role = 'ADMIN', "emailVerified" = true WHERE email = 'you@example.com';
```

That admin can create others in the admin area.

## Icon routes

| Route | Access | What it does |
|---|---|---|
| `GET /svg/:names?w=64&h=64` | Public | One icon, or up to 20 separated by commas |
| `GET /svg` | Public | List and search; only admins see icons that are not public |
| `POST /svg/:names/track` | Public | Count a copied link or embed |
| `POST /svg/upload` | Admin | Add one SVG file |
| `POST /svg/paste-bulk` | Admin | Add up to 50 icons as markup |
| `PATCH /svg/:name` | Admin | Change the title, visibility or drawing |
| `DELETE /svg/:name` | Admin | Delete an icon |

Uploaded SVGs are validated and sanitized before they are stored.

## Run the tests

Tests need their own local PostgreSQL database. **They delete its data.** They refuse to run unless the host is `localhost` or `127.0.0.1` and the database name contains `test`.

1. Create the database:

   ```bash
   createdb -h localhost -U postgres skillsvg_test
   ```

2. Set `TEST_DATABASE_URL` in `.env`.

3. Apply the migrations, and repeat this after adding a new one:

   ```bash
   pnpm test:migrate
   ```

4. Run the tests:

   ```bash
   pnpm test
   ```
