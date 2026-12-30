import assert from "node:assert/strict";
import { after, before, beforeEach, test } from "node:test";
import { api, createUser, prisma, resetDb, signIn, startApp, stopApp } from "./helpers";

let adminId: string;
let admin: string;
let userId: string;
let user: string;

before(startApp);
after(stopApp);
beforeEach(async () => {
  await resetDb();
  adminId = (await createUser({ name: "Root Admin", email: "root@example.com", role: "ADMIN" })).id;
  admin = await signIn(adminId);
  userId = (await createUser({ name: "Plain User", email: "plain@example.com" })).id;
  user = await signIn(userId);
});

const roleOf = async (email: string) =>
  (await prisma.user.findUnique({ where: { email } }))?.role;

test("registration creates a USER and ignores a supplied role", async () => {
  const body = { name: "New Person", email: "new@example.com", password: "password123" };
  assert.equal((await api("POST", "/auth/register", { body })).status, 201);
  assert.equal(await roleOf("new@example.com"), "USER");

  await api("POST", "/auth/register", {
    body: { ...body, email: "sneaky@example.com", role: "ADMIN" },
  });
  assert.notEqual(await roleOf("sneaky@example.com"), "ADMIN");
});

test("Better Auth's own endpoints cannot set a role", async () => {
  const origin = { Origin: "http://localhost:3000" };
  const body = { name: "New Person", email: "direct@example.com", password: "password123" };
  await api("POST", "/api/auth/sign-up/email", { body: { ...body, role: "ADMIN" }, headers: origin });
  assert.notEqual(await roleOf(body.email), "ADMIN");

  // Without a role the same request works, so the refusal above is about the role.
  const ok = await api("POST", "/api/auth/sign-up/email", {
    body: { ...body, email: "direct2@example.com" },
    headers: origin,
  });
  assert.equal(ok.status, 200);
  assert.equal(await roleOf("direct2@example.com"), "USER");

  const auth = { Origin: origin.Origin, Authorization: `Bearer ${ok.json.token}` };
  const rename = await api("POST", "/api/auth/update-user", { body: { name: "Renamed" }, headers: auth });
  assert.equal(rename.status, 200);
  await api("POST", "/api/auth/update-user", { body: { role: "ADMIN" }, headers: auth });
  assert.equal(await roleOf("direct2@example.com"), "USER");
});

test("profile update ignores a role", async () => {
  const res = await api("PATCH", "/users/me", { cookie: user, body: { name: "Changed", role: "ADMIN" } });
  assert.equal(res.status, 200);
  assert.equal(await roleOf("plain@example.com"), "USER");
});

const newAdmin = {
  password: "password123",
  admin: { name: "Second Admin", email: "Second@Example.com", contactNumber: "01700000000" },
};

test("a created admin can sign in at once", async () => {
  const res = await api("POST", "/users/create-admin", { cookie: admin, body: newAdmin });
  assert.equal(res.status, 201);
  assert.equal(res.json.data.phone, "01700000000");
  assert.ok(!("password" in res.json.data));

  const login = await api("POST", "/auth/login", {
    body: { email: "Second@Example.com", password: "password123" },
  });
  assert.equal(login.status, 200);
  assert.equal(login.json.data.user.role, "ADMIN");
  assert.ok(login.json.data.accessToken);

  const list = await api("GET", "/users", {
    cookie: `better-auth.session_token=${login.json.data.token}`,
  });
  assert.equal(list.status, 200);
});

test("create-admin rejects duplicates, bad input and non-admins", async () => {
  const duplicate = { ...newAdmin, admin: { ...newAdmin.admin, email: "PLAIN@example.com" } };
  assert.equal((await api("POST", "/users/create-admin", { cookie: admin, body: duplicate })).status, 409);
  assert.equal(await roleOf("plain@example.com"), "USER");

  const weak = { ...newAdmin, password: "short" };
  assert.equal((await api("POST", "/users/create-admin", { cookie: admin, body: weak })).status, 400);

  assert.equal((await api("POST", "/users/create-admin", { body: newAdmin })).status, 401);
  assert.equal((await api("POST", "/users/create-admin", { cookie: user, body: newAdmin })).status, 403);
  assert.equal(await prisma.user.count(), 2);
});

test("lists users with combined filters and paging", async () => {
  await createUser({ name: "Ali Khan", email: "ak@example.com", role: "ADMIN" });
  await createUser({ name: "Someone", email: "ALI@example.com", role: "ADMIN", emailVerified: false });
  await createUser({ name: "Ali User", email: "au@example.com" });

  const get = async (q: string) => (await api("GET", `/users?${q}`, { cookie: admin })).json;

  assert.equal((await get("search=ali")).meta.total, 3);
  assert.equal((await get("search=ali&role=ADMIN")).meta.total, 2);
  const unverified = await get("search=ali&role=ADMIN&verified=false");
  assert.deepEqual(unverified.data.map((u: any) => u.name), ["Someone"]);
  assert.equal((await get("verified=true")).meta.total, 4);

  const page = await get("limit=2&page=2");
  assert.equal(page.data.length, 2);
  assert.deepEqual(page.meta, { total: 5, page: 2, limit: 2, totalPages: 3 });
  assert.equal((await get("limit=1")).data[0].name, "Ali User");
});

test("reports last activity and never returns credentials", async () => {
  await createUser({ name: "Never Here", password: "legacy-secret" });
  const res = await api("GET", "/users", { cookie: admin });
  const byName = new Map<string, any>(res.json.data.map((u: any) => [u.name, u]));
  assert.equal(byName.get("Never Here").lastActiveAt, null);
  assert.ok(byName.get("Plain User").lastActiveAt);
  assert.deepEqual(Object.keys(res.json.data[0]).sort(), [
    "createdAt", "email", "emailVerified", "id", "image", "lastActiveAt", "name", "phone", "role",
  ]);
  assert.ok(!res.text.includes("legacy-secret"));
});

test("counts describe all accounts", async () => {
  await createUser({ emailVerified: false, createdAt: new Date(Date.now() - 31 * 86_400_000) });
  const res = await api("GET", "/users/stats", { cookie: admin });
  assert.deepEqual(res.json.data, { total: 3, admins: 1, verified: 2, joinedLast30Days: 2 });
});

test("user management is for admins only", async () => {
  const calls: Array<[string, string, unknown?]> = [
    ["GET", "/users"],
    ["GET", "/users/stats"],
    ["PATCH", `/users/${userId}/role`, { role: "ADMIN" }],
    ["POST", `/users/${adminId}/revoke-sessions`],
  ];
  for (const [method, path, body] of calls) {
    assert.equal((await api(method, path, { body })).status, 401, `${method} ${path}`);
    assert.equal((await api(method, path, { body, cookie: user })).status, 403, `${method} ${path}`);
  }
  assert.equal(await roleOf("plain@example.com"), "USER");
});

test("a role change applies and ends the user's sessions", async () => {
  const promote = await api("PATCH", `/users/${userId}/role`, { cookie: admin, body: { role: "ADMIN" } });
  assert.equal(promote.status, 200);
  assert.equal(promote.json.data.role, "ADMIN");
  assert.equal((await api("GET", "/auth/me", { cookie: user })).status, 401);

  const promoted = await signIn(userId);
  assert.equal((await api("GET", "/users", { cookie: promoted })).status, 200);
  await api("PATCH", `/users/${userId}/role`, { cookie: admin, body: { role: "USER" } });
  assert.equal((await api("GET", "/users", { cookie: promoted })).status, 401);
  assert.equal(await roleOf("plain@example.com"), "USER");
});

test("role change rejects self, unknown users and unknown roles", async () => {
  const change = (id: string, role: string) =>
    api("PATCH", `/users/${id}/role`, { cookie: admin, body: { role } });
  assert.equal((await change(adminId, "USER")).status, 400);
  assert.equal(await roleOf("root@example.com"), "ADMIN");
  assert.equal((await change("missing", "ADMIN")).status, 404);
  assert.equal((await change(userId, "OWNER")).status, 400);
});

test("revoking sessions signs the user out", async () => {
  await signIn(userId);
  const res = await api("POST", `/users/${userId}/revoke-sessions`, { cookie: admin });
  assert.deepEqual(res.json.data, { revoked: 2 });
  assert.equal((await api("GET", "/auth/me", { cookie: user })).status, 401);
  assert.equal((await api("POST", `/users/${adminId}/revoke-sessions`, { cookie: admin })).status, 400);
  assert.equal((await api("POST", "/users/missing/revoke-sessions", { cookie: admin })).status, 404);
});
