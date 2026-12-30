import { prisma } from "../../lib/prisma";
import { buildMeta, buildQuery } from "../../utils/queryBuilder";
import { ICreateRequestSvg } from "./requestSvg.interface";

const createRequest = async (
  payload: ICreateRequestSvg,
  meta: { ip?: string; country?: string }
) => {
  const { name } = payload;

  // optional: prevent duplicate spam (same name recent)
  const existing = await prisma.requestSvg.findFirst({
    where: {
      name: {
        equals: name,
        mode: "insensitive",
      },
    },
  });

  if (existing) {
    return existing; // already requested
  }

  const createData: { name: string; ip?: string | null; country?: string | null } = {
    name,
  };

  if (meta.ip !== undefined) createData.ip = meta.ip;
  if (meta.country !== undefined) createData.country = meta.country;

  const result = await prisma.requestSvg.create({
    data: createData,
  });

  return result;
};

// generateSvgSlug is not used here: it turns both "C++" and "C#" into "c".
const toSlug = (name: string) => name.trim().toLowerCase().replace(/\s+/g, "-");

/** Finds, for each name, the icon whose title or slug is exactly that name. */
const findMatchingIcons = async (names: string[]) => {
  if (names.length === 0) return () => null;

  const icons = await prisma.svgFile.findMany({
    where: {
      OR: names.flatMap((name) => [
        { title: { equals: name.trim(), mode: "insensitive" as const } },
        { slug: toSlug(name) },
      ]),
    },
    select: { slug: true, title: true },
  });

  return (name: string) =>
    icons.find(
      (icon) =>
        icon.slug === toSlug(name) || icon.title?.toLowerCase() === name.trim().toLowerCase(),
    ) ?? null;
};

// admin: list requests
const getAllRequests = async (query: Record<string, unknown>) => {
  const { where, orderBy, skip, take, page, limit } = buildQuery(query, {
    searchFields: ["name"],
    filterableFields: ["status"],
    defaultSortBy: "createdAt",
    maxLimit: 100,
  });

  const [requests, total] = await Promise.all([
    prisma.requestSvg.findMany({ where, orderBy: [orderBy, { id: "asc" }], skip, take }),
    prisma.requestSvg.count({ where }),
  ]);

  const matchFor = await findMatchingIcons(
    requests.filter((r) => r.status === "PENDING").map((r) => r.name),
  );

  return {
    data: requests.map((request) => ({
      ...request,
      matchingIcon: request.status === "PENDING" ? matchFor(request.name) : null,
    })),
    meta: buildMeta(total, page, limit),
  };
};

// admin: mark as added
const markAsAdded = async (id: string) => {
  return prisma.requestSvg.update({
    where: { id },
    data: {
      status: "ADDED",
    },
  });
};

// admin: undo "mark as added"
const reopen = async (id: string) => {
  return prisma.requestSvg.update({ where: { id }, data: { status: "PENDING" } });
};

// admin: delete a request; icons are not affected
const deleteRequest = async (id: string) => {
  await prisma.requestSvg.delete({ where: { id } });
  return { deleted: true };
};

export const requestSvgService = {
  reopen,
  deleteRequest,
  createRequest,
  getAllRequests,
  markAsAdded,
};