import assert from "node:assert/strict";
import { after, before, beforeEach, test } from "node:test";
import { getUsageContext } from "../src/app/utils/recordUsage";
import { EventType } from "../src/generated/prisma/enums";
import { api, createUser, prisma, resetDb, signIn, startApp, stopApp } from "./helpers";

const realFetch = globalThis.fetch;
let admin: string;
let user: string;

before(async () => {
  globalThis.fetch = async (input, init) =>
    String(input).startsWith("https://cdn.test/")
      ? new Response('<svg viewBox="0 0 1 1"></svg>')
      : realFetch(input, init);
  await startApp();
});
after(async () => {
  await stopApp();
  globalThis.fetch = realFetch;
});
beforeEach(async () => {
  await settle();
  await resetDb();
  admin = await signIn((await createUser({ role: "ADMIN" })).id);
  user = await signIn((await createUser()).id);
  for (const slug of ["react", "next", "vue"]) {
    await prisma.svgFile.create({
      data: { id: slug, slug, originalSvg: "", sanitizedSvg: "", cdnUrl: `https://cdn.test/${slug}`, fileSize: 0 },
    });
  }
});

/** Views are written after the response. */
const settle = () => new Promise((resolve) => setTimeout(resolve, 150));
const context = (referer?: string, country?: string) =>
  getUsageContext({ headers: { referer, "x-vercel-ip-country": country } } as any);

test("keeps only the country and referring hostname", () => {
  assert.deepEqual(context("https://example.com/profile?user=1", "US"), {
    country: "US",
    referrer: "example.com",
    isOwnPage: false,
  });
  assert.deepEqual(context(), { country: null, referrer: null, isOwnPage: false });
  assert.equal(context("not a url").referrer, null);
  assert.equal(context("http://localhost:3000/").isOwnPage, true);
  assert.equal(context("https://localhost.example.com/").isOwnPage, false);
});

test("records outside views, but not views from this site", async () => {
  await api("GET", "/svg/react", { headers: { Referer: "http://localhost:3000/" } });
  await api("GET", "/svg/react,next", { headers: { Referer: "http://localhost:3000/admin/svg" } });
  await settle();
  assert.equal(await prisma.usageEvent.count(), 0);

  await api("GET", "/svg/react", {
    headers: { Referer: "https://example.com/a?b=c", "X-Vercel-IP-Country": "US" },
  });
  await api("GET", "/svg/react,next");
  await settle();
  const events = await prisma.usageEvent.findMany({ orderBy: { createdAt: "asc" } });
  assert.equal(events.length, 3);
  assert.equal(events[0]!.referrer, "example.com");
  assert.equal(events[0]!.country, "US");
  assert.ok(events.every((e) => e.ip === null && e.userAgent === null && e.eventType === "VIEW"));
  assert.equal((await prisma.svgFile.findUnique({ where: { slug: "react" } }))?.viewCount, 2);
});

test("icons are served when recording fails", async (t) => {
  const log = t.mock.method(console, "error", () => {});
  const real = prisma.$transaction;
  (prisma as any).$transaction = () => Promise.reject(new Error("database down"));
  try {
    const res = await api("GET", "/svg/react");
    await settle();
    assert.equal(res.status, 200);
    assert.match(res.text, /<svg/);
    assert.equal(log.mock.callCount(), 1);
  } finally {
    (prisma as any).$transaction = real;
  }
});

test("tracks copies for up to 20 icons", async () => {
  const track = (slugs: string) => api("POST", `/svg/${slugs}/track`, { body: { type: "link" } });
  const copies = async () =>
    Object.fromEntries(
      (await prisma.svgFile.findMany({ orderBy: { slug: "asc" } })).map((s) => [s.slug, s.copyCount]),
    );

  assert.equal((await track("react")).status, 200);
  assert.equal((await track("react,next,react,unknown")).status, 200);
  assert.deepEqual(await copies(), { next: 1, react: 2, vue: 0 });
  assert.equal(await prisma.usageEvent.count({ where: { eventType: "COPY_LINK" } }), 3);

  assert.equal((await track("unknown,missing")).status, 404);
  assert.equal((await track(Array(21).fill("react").join(","))).status, 400);
  assert.deepEqual(await copies(), { next: 1, react: 2, vue: 0 });
});

const event = (svgFileId: string, eventType: EventType, createdAt: string, extra = {}) =>
  prisma.usageEvent.create({ data: { svgFileId, eventType, createdAt: new Date(createdAt), ...extra } });

test("summarises a range", async () => {
  await event("vue", "VIEW", "2026-05-31T23:59:59.999Z"); // previous period
  await event("react", "VIEW", "2026-06-01T00:00:00.000Z", { country: "BD", referrer: "github.com" });
  await event("react", "VIEW", "2026-06-01T23:59:59.999Z", { country: "BD" });
  await event("next", "VIEW", "2026-06-03T12:00:00.000Z", { country: "US" });
  await event("next", "COPY_LINK", "2026-06-03T12:00:00.000Z");
  await event("vue", "VIEW", "2026-06-04T00:00:00.000Z"); // end is exclusive

  const { data } = (
    await api("GET", "/usage-events/summary?from=2026-06-01T00:00:00Z&to=2026-06-04T00:00:00Z", { cookie: admin })
  ).json;
  assert.equal(data.totalEvents, 4);
  assert.equal(data.views, 3);
  assert.equal(data.copies, 1);
  assert.deepEqual(data.previous, { totalEvents: 1, views: 1, copies: 0 });
  assert.deepEqual(data.daily, [
    { day: "2026-06-01", views: 2, copies: 0 },
    { day: "2026-06-02", views: 0, copies: 0 },
    { day: "2026-06-03", views: 1, copies: 1 },
  ]);
  const top = (rows: any[]) => rows.map((r) => [r.svgFile.slug, r.count]);
  assert.deepEqual(top(data.topViewed), [["react", 2], ["next", 1]]);
  assert.deepEqual(top(data.topCopied), [["next", 1]]);
  assert.deepEqual(data.countries, { items: [{ name: "BD", count: 2 }, { name: "US", count: 1 }], unknown: 1 });
  assert.deepEqual(data.referrers, { items: [{ name: "github.com", count: 1 }], unknown: 3 });
});

test("summary defaults to 30 days, limits the range and is for admins only", async () => {
  const get = (query: string, cookie?: string) =>
    api("GET", `/usage-events/summary${query}`, cookie ? { cookie } : {});
  const { range } = (await get("", admin)).json.data;
  assert.equal(Date.parse(range.to) - Date.parse(range.from), 30 * 86_400_000);
  assert.equal((await get("?from=2024-01-01T00:00:00Z&to=2026-01-01T00:00:00Z", admin)).status, 400);
  assert.equal((await get("?from=2026-01-02T00:00:00Z&to=2026-01-01T00:00:00Z", admin)).status, 400);
  assert.equal((await get("")).status, 401);
  assert.equal((await get("", user)).status, 403);
});
