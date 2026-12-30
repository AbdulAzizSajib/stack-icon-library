import { randomUUID } from "node:crypto";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import app from "../src/app/app";
import { prisma } from "../src/app/lib/prisma";
import type { Prisma } from "../src/generated/prisma/client";

export { prisma };

let server: Server;
let baseUrl = "";

export const startApp = async () => {
  server = createServer(app);
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
};

export const stopApp = async () => {
  server.closeAllConnections();
  await new Promise((resolve) => server.close(resolve));
  await prisma.$disconnect();
};

export const resetDb = async () => {
  await prisma.usageEvent.deleteMany();
  await prisma.svgFile.deleteMany();
  await prisma.requestSvg.deleteMany();
  await prisma.verification.deleteMany();
  await prisma.user.deleteMany();
};

export const createUser = (data: Partial<Prisma.UserUncheckedCreateInput> = {}) =>
  prisma.user.create({
    data: { name: "Test User", email: `${randomUUID()}@example.com`, emailVerified: true, ...data },
  });

/** Creates a session and returns its cookie header. */
export const signIn = async (userId: string, expiresAt = new Date(Date.now() + 3_600_000)) => {
  const token = randomUUID();
  await prisma.session.create({ data: { userId, token, expiresAt } });
  return `better-auth.session_token=${token}`;
};

export const api = async (
  method: string,
  path: string,
  options: { cookie?: string; body?: unknown; headers?: Record<string, string> } = {},
) => {
  const res = await fetch(baseUrl + path, {
    method,
    headers: {
      ...(options.body === undefined ? {} : { "Content-Type": "application/json" }),
      ...(options.cookie ? { Cookie: options.cookie } : {}),
      ...options.headers,
    },
    ...(options.body === undefined ? {} : { body: JSON.stringify(options.body) }),
  });
  const text = await res.text();
  let json: any = null;
  try {
    json = JSON.parse(text);
  } catch {
    // Not every route returns JSON.
  }
  return { status: res.status, headers: res.headers, text, json };
};
