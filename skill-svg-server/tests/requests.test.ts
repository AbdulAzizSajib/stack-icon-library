import assert from "node:assert/strict";
import { after, before, beforeEach, test } from "node:test";
import { api, createUser, prisma, resetDb, signIn, startApp, stopApp } from "./helpers";

let admin: string;
let user: string;

before(startApp);
after(stopApp);
beforeEach(async () => {
  await resetDb();
  admin = await signIn((await createUser({ role: "ADMIN" })).id);
  user = await signIn((await createUser()).id);
});

const add = (name: string, status: "PENDING" | "ADDED" = "PENDING") =>
  prisma.requestSvg.create({ data: { name, status } });
const list = (query = "") => api("GET", `/request-svg${query}`, { cookie: admin });

test("filters, searches and pages", async () => {
  await add("Spotify");
  await add("Spotlight", "ADDED");
  await add("Stripe");
  assert.equal((await list()).json.meta.total, 3);
  assert.equal((await list("?status=PENDING")).json.meta.total, 2);
  assert.equal((await list("?search=SPOT")).json.meta.total, 2);
  const both = await list("?search=spot&status=ADDED");
  assert.deepEqual(both.json.data.map((r: any) => r.name), ["Spotlight"]);

  const page = await list("?limit=2&page=2");
  assert.deepEqual(page.json.data.map((r: any) => r.name), ["Spotify"]);
  assert.deepEqual(page.json.meta, { total: 3, page: 2, limit: 2, totalPages: 2 });
  assert.equal((await list("?status=NOPE")).status, 400);
});

test("reopens and deletes requests", async () => {
  const { id } = await add("Stripe", "ADDED");
  const reopened = await api("PATCH", `/request-svg/${id}/reopen`, { cookie: admin });
  assert.equal(reopened.json.data.status, "PENDING");
  assert.equal((await api("DELETE", `/request-svg/${id}`, { cookie: admin })).status, 200);
  assert.equal(await prisma.requestSvg.count(), 0);
  assert.equal((await api("DELETE", `/request-svg/${id}`, { cookie: admin })).status, 404);
  assert.equal((await api("PATCH", `/request-svg/${id}/reopen`, { cookie: admin })).status, 404);
});

test("request management is for admins only", async () => {
  const { id } = await add("Stripe", "ADDED");
  for (const [method, path] of [
    ["GET", "/request-svg"],
    ["PATCH", `/request-svg/${id}/reopen`],
    ["PATCH", `/request-svg/${id}/mark-added`],
    ["DELETE", `/request-svg/${id}`],
  ] as const) {
    assert.equal((await api(method, path)).status, 401);
    assert.equal((await api(method, path, { cookie: user })).status, 403);
  }
  assert.equal((await prisma.requestSvg.findUnique({ where: { id } }))?.status, "ADDED");
});

test("suggests only exact matches", async () => {
  const icon = (slug: string, title: string | null) =>
    prisma.svgFile.create({
      data: { slug, title, originalSvg: "", sanitizedSvg: "", cdnUrl: "", fileSize: 0 },
    });
  await icon("spotify-2", "spotify");
  await icon("visual-studio", null);
  await icon("google", "Google");
  await icon("c", "C");
  for (const name of ["Spotify", "Visual Studio", "Go", "C++"]) await add(name);
  await add("Google", "ADDED");

  const matches = Object.fromEntries(
    (await list()).json.data.map((r: any) => [r.name, r.matchingIcon?.slug ?? null]),
  );
  assert.deepEqual(matches, {
    Spotify: "spotify-2",
    "Visual Studio": "visual-studio",
    Go: null,
    "C++": null,
    Google: null,
  });
});
