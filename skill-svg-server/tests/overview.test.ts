import assert from "node:assert/strict";
import { after, before, beforeEach, test } from "node:test";
import { api, createUser, prisma, resetDb, signIn, startApp, stopApp } from "./helpers";

before(startApp);
after(stopApp);
beforeEach(resetDb);

const overview = (cookie?: string) => api("GET", "/admin/overview", cookie ? { cookie } : {});
const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000);

test("reports zeros for an empty library", async () => {
  const admin = await signIn((await createUser({ role: "ADMIN" })).id);
  assert.deepEqual((await overview(admin)).json.data, {
    icons: { total: 0, public: 0, unlisted: 0, private: 0, addedLast30Days: 0 },
    viewsLast30Days: 0,
    copiesLast30Days: 0,
    pendingRequests: 0,
    users: 1,
    recentIcons: [],
    recentRequests: [],
  });
});

test("counts stored data within the last 30 days", async () => {
  const admin = await signIn((await createUser({ role: "ADMIN" })).id);
  await createUser();
  const visibilities = ["PUBLIC", "PUBLIC", "PUBLIC", "UNLISTED", "PRIVATE", "PUBLIC"] as const;
  for (const [i, visibility] of visibilities.entries()) {
    await prisma.svgFile.create({
      data: {
        id: `i${i}`, slug: `i${i}`, visibility, originalSvg: "", sanitizedSvg: "", cdnUrl: "", fileSize: 0,
        createdAt: daysAgo(i === 5 ? 31 : i),
      },
    });
    await prisma.requestSvg.create({
      data: { name: `r${i}`, status: i === 0 ? "ADDED" : "PENDING", createdAt: daysAgo(i) },
    });
  }
  await prisma.usageEvent.createMany({
    data: [
      { svgFileId: "i0", eventType: "VIEW", createdAt: daysAgo(29.9) },
      { svgFileId: "i0", eventType: "VIEW", createdAt: daysAgo(30.1) },
      { svgFileId: "i0", eventType: "COPY_LINK" },
    ],
  });

  const { data } = (await overview(admin)).json;
  assert.deepEqual(data.icons, { total: 6, public: 4, unlisted: 1, private: 1, addedLast30Days: 5 });
  assert.equal(data.viewsLast30Days, 1);
  assert.equal(data.copiesLast30Days, 1);
  assert.equal(data.pendingRequests, 5);
  assert.equal(data.users, 2);
  assert.deepEqual(data.recentIcons.map((i: any) => i.slug), ["i0", "i1", "i2", "i3", "i4"]);
  assert.deepEqual(data.recentRequests.map((r: any) => r.name), ["r1", "r2", "r3", "r4", "r5"]);
});

test("is for admins only", async () => {
  assert.equal((await overview()).status, 401);
  assert.equal((await overview(await signIn((await createUser()).id))).status, 403);
});
