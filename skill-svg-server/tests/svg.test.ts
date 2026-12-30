import assert from "node:assert/strict";
import { after, before, beforeEach, test } from "node:test";
import { PassThrough } from "node:stream";
import { v2 as cloudinary } from "cloudinary";
import type { Visibility } from "../src/generated/prisma/client";
import { api, createUser, prisma, resetDb, signIn, startApp, stopApp } from "./helpers";

const CDN = "https://cdn.test/";
const realFetch = globalThis.fetch;

let admin: string;
let user: string;

before(async () => {
  // Icons are read from the CDN by the app; answer those requests locally.
  globalThis.fetch = async (input, init) => {
    const url = String(input);
    if (!url.startsWith(CDN)) return realFetch(input, init);
    const slug = url.slice(CDN.length);
    return new Response(`<svg viewBox="0 0 10 10" width="10" height="10" fill="none"><path id="${slug}"/></svg>`);
  };
  await startApp();
});
after(async () => {
  await stopApp();
  globalThis.fetch = realFetch;
});
beforeEach(async () => {
  // Views are written after the response; let them finish before clearing.
  await new Promise((resolve) => setTimeout(resolve, 100));
  await resetDb();
  admin = await signIn((await createUser({ role: "ADMIN" })).id);
  user = await signIn((await createUser()).id);
  await createIcon("react");
  await createIcon("next");
  await createIcon("secret", "PRIVATE");
  await createIcon("hidden", "UNLISTED");
});

const createIcon = (slug: string, visibility: Visibility = "PUBLIC") =>
  prisma.svgFile.create({
    data: {
      slug,
      title: slug,
      visibility,
      originalSvg: "<svg/>",
      sanitizedSvg: "<svg/>",
      cdnUrl: CDN + slug,
      fileSize: 6,
      isValid: true,
    },
  });

test("only admins can change the library", async () => {
  const calls: Array<[string, string, unknown, number]> = [
    // The last value is the admin's result for this body: accepted by
    // authorization, then rejected as invalid input before any upload.
    ["POST", "/svg/upload", {}, 400],
    ["POST", "/svg/paste-bulk", { items: [] }, 400],
    ["PATCH", "/svg/react", { title: "Changed" }, 200],
  ];
  for (const [method, path, body, adminStatus] of calls) {
    assert.equal((await api(method, path, { body })).status, 401, `${method} ${path}`);
    assert.equal((await api(method, path, { body, cookie: user })).status, 403, `${method} ${path}`);
    assert.equal((await api(method, path, { body, cookie: admin })).status, adminStatus, `${method} ${path}`);
  }
  assert.equal((await api("DELETE", "/svg/react")).status, 401);
  assert.equal((await api("DELETE", "/svg/react", { cookie: user })).status, 403);
  assert.equal(await prisma.svgFile.count(), 4);
  assert.equal((await api("DELETE", "/svg/react", { cookie: admin })).status, 200);
  assert.equal(await prisma.svgFile.count(), 3);
});

const slugs = (res: Awaited<ReturnType<typeof api>>) => res.json.data.map((s: any) => s.slug).sort();

test("non-admins only ever list public icons", async () => {
  const expired = await signIn(
    (await createUser({ role: "ADMIN" })).id,
    new Date(Date.now() - 1000),
  );
  for (const cookie of [undefined, user, expired, "better-auth.session_token=unknown"]) {
    for (const query of ["", "?visibility=PRIVATE", "?visibility=UNLISTED", "?search=secret"]) {
      const res = await api("GET", `/svg${query}`, cookie ? { cookie } : {});
      assert.equal(res.status, 200);
      const expected = query.includes("search") ? [] : ["next", "react"];
      assert.deepEqual(slugs(res), expected, `${cookie} ${query}`);
      assert.equal(res.json.meta.total, expected.length);
    }
  }
});

test("admins list every icon and can filter", async () => {
  const all = await api("GET", "/svg", { cookie: admin });
  assert.deepEqual(slugs(all), ["hidden", "next", "react", "secret"]);
  const secret = await api("GET", "/svg?visibility=PRIVATE", { cookie: admin });
  assert.deepEqual(slugs(secret), ["secret"]);
});

test("sorting is stable across pages when values are equal", async () => {
  await prisma.svgFile.update({ where: { slug: "next" }, data: { viewCount: 5 } });
  const seen: string[] = [];
  for (const page of [1, 2, 3, 4]) {
    const res = await api("GET", `/svg?sortBy=viewCount&sortOrder=desc&limit=1&page=${page}`, { cookie: admin });
    seen.push(res.json.data[0].slug);
  }
  assert.equal(seen[0], "next");
  assert.equal(new Set(seen).size, 4);
});

test("published links keep working for every visibility", async () => {
  const single = await api("GET", "/svg/secret?w=64&h=48");
  assert.equal(single.status, 200);
  assert.match(single.headers.get("content-type") ?? "", /^image\/svg\+xml/);
  assert.match(single.text, /width="64"/);
  assert.match(single.text, /height="48"/);
  assert.match(single.text, /id="secret"/);

  const combined = await api("GET", "/svg/secret,react,next?w=64&h=64");
  assert.equal(combined.status, 200);
  assert.deepEqual([...combined.text.matchAll(/id="(\w+)"/g)].map((m) => m[1]), ["secret", "react", "next"]);
  assert.match(combined.text, /^<svg [^>]*width="208" height="64"/);
  assert.match(combined.text, /^<svg [^>]*xmlns:xlink=/);
  assert.equal(combined.text.match(/ fill="none"/g)?.length, 3);
});

test("an icon's drawing can be replaced without changing its link", async (t) => {
  let uploads = 0;
  t.mock.method(cloudinary.uploader, "upload_stream", (_options: unknown, done: any) => {
    uploads += 1;
    const stream = new PassThrough().resume();
    stream.on("end", () => done(undefined, { secure_url: CDN + "image/upload/v2/new.svg" }));
    return stream;
  });
  const svgContent = '<svg viewBox="0 0 2 2" onload="x()"><path d="M1 1"/></svg>';

  assert.equal((await api("PATCH", "/svg/react", { cookie: user, body: { svgContent } })).status, 403);
  const invalid = await api("PATCH", "/svg/react", { cookie: admin, body: { svgContent: "not an svg at all" } });
  assert.equal(invalid.status, 422);
  assert.equal(uploads, 0);

  await prisma.svgFile.update({ where: { slug: "react" }, data: { viewCount: 7 } });
  const res = await api("PATCH", "/svg/react", { cookie: admin, body: { svgContent } });
  assert.equal(res.status, 200);
  const saved = await prisma.svgFile.findUniqueOrThrow({ where: { slug: "react" } });
  assert.equal(saved.title, "react");
  assert.equal(saved.viewCount, 7);
  assert.equal(saved.cdnUrl, CDN + "image/upload/fl_sanitize/v2/new.svg");
  assert.doesNotMatch(saved.sanitizedSvg, /onload/);

  await api("PATCH", "/svg/react", { cookie: admin, body: { title: "React" } });
  assert.equal(uploads, 1);
});

test("bulk paste saves items that share a title and reports the rest by index", async (t) => {
  t.mock.method(cloudinary.uploader, "upload_stream", (_options: unknown, done: any) => {
    const stream = new PassThrough().resume();
    stream.on("end", () => done(undefined, { secure_url: CDN + "image/upload/v1/x.svg" }));
    return stream;
  });
  const svgContent = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1 1"><path d="M0 0"/></svg>';
  const res = await api("POST", "/svg/paste-bulk", {
    cookie: admin,
    body: { items: [{ svgContent }, { svgContent: "not an svg at all" }, { svgContent }, { svgContent, title: "React" }] },
  });
  assert.equal(res.json.data.successful, 3);
  assert.deepEqual(res.json.data.errors.map((e: any) => e.index), [1]);
  const saved = res.json.data.results.map((r: any) => r.data.slug);
  assert.equal(new Set(saved).size, 3);
  assert.ok(saved.includes("react-2"));
});
