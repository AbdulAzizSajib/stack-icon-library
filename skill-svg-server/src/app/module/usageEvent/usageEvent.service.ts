import status from "http-status";
import { EventType, Prisma } from "../../../generated/prisma/client";
import AppError from "../../errorHelpers/AppError";
import { prisma } from "../../lib/prisma";
import { buildMeta, buildQuery } from "../../utils/queryBuilder";

const listUsageEvents = async (query: Record<string, unknown>) => {
  const { where, orderBy, skip, take, page, limit } = buildQuery(query, {
    sortableFields: ["createdAt"],
    filterableFields: ["eventType", "country", "svgFileId"],
    defaultSortBy: "createdAt",
    defaultSortOrder: "desc",
  });

  const from = typeof query.from === "string" ? query.from : undefined;
  const to = typeof query.to === "string" ? query.to : undefined;

  if (from || to) {
    const and = (where.AND as Record<string, unknown>[]) ?? [];
    and.push({
      createdAt: {
        ...(from ? { gte: new Date(from) } : {}),
        ...(to ? { lte: new Date(to) } : {}),
      },
    });
    where.AND = and;
  }

  const [data, total] = await Promise.all([
    prisma.usageEvent.findMany({
      where,
      skip,
      take,
      orderBy,
      include: {
        svgFile: {
          select: {
            id: true,
            slug: true,
            title: true,
            cdnUrl: true,
          },
        },
      },
    }),
    prisma.usageEvent.count({ where }),
  ]);

  return { data, meta: buildMeta(total, page, limit) };
};

const DAY = 24 * 60 * 60 * 1000;
const DEFAULT_RANGE_DAYS = 30;
const MAX_RANGE_DAYS = 366;

const utcDay = (date: Date) => date.toISOString().slice(0, 10);

const getUsageSummary = async (query: Record<string, unknown>) => {
  const to = typeof query.to === "string" ? new Date(query.to) : new Date();
  const from =
    typeof query.from === "string"
      ? new Date(query.from)
      : new Date(to.getTime() - DEFAULT_RANGE_DAYS * DAY);
  const length = to.getTime() - from.getTime();

  if (length <= 0) throw new AppError(status.BAD_REQUEST, "from must be before to");
  if (length > MAX_RANGE_DAYS * DAY) {
    throw new AppError(status.BAD_REQUEST, `The range cannot exceed ${MAX_RANGE_DAYS} days`);
  }

  // The end is exclusive, so adjoining periods never count an event twice.
  const where = { createdAt: { gte: from, lt: to } };
  const previousWhere = {
    createdAt: { gte: new Date(from.getTime() - length), lt: from },
  };

  const countByType = (range: Prisma.UsageEventWhereInput) =>
    prisma.usageEvent.groupBy({
      by: ["eventType"],
      where: range,
      _count: { _all: true },
      orderBy: { _count: { eventType: "desc" } },
    });
  const topIcons = (range: Prisma.UsageEventWhereInput) =>
    prisma.usageEvent.groupBy({
      by: ["svgFileId"],
      where: range,
      _count: { _all: true },
      orderBy: [{ _count: { svgFileId: "desc" } }, { svgFileId: "asc" }],
      take: 10,
    });

  const [
    eventBreakdownRows,
    previousRows,
    topRows,
    topViewedRows,
    topCopiedRows,
    countryRows,
    referrerRows,
    unknownCountries,
    unknownReferrers,
    dailyRows,
  ] = await Promise.all([
    countByType(where),
    countByType(previousWhere),
    topIcons(where),
    topIcons({ ...where, eventType: EventType.VIEW }),
    topIcons({ ...where, eventType: EventType.COPY_LINK }),
    prisma.usageEvent.groupBy({
      by: ["country"],
      where: { ...where, country: { not: null } },
      _count: { _all: true },
      orderBy: { _count: { country: "desc" } },
      take: 10,
    }),
    prisma.usageEvent.groupBy({
      by: ["referrer"],
      where: { ...where, referrer: { not: null } },
      _count: { _all: true },
      orderBy: { _count: { referrer: "desc" } },
      take: 10,
    }),
    prisma.usageEvent.count({ where: { ...where, country: null } }),
    prisma.usageEvent.count({ where: { ...where, referrer: null } }),
    // Prisma cannot group by day. Timestamps are stored in UTC.
    prisma.$queryRaw<Array<{ day: string; views: number; copies: number }>>`
      SELECT to_char("createdAt", 'YYYY-MM-DD') AS day,
             (count(*) FILTER (WHERE "eventType" = 'VIEW'))::int AS views,
             (count(*) FILTER (WHERE "eventType" = 'COPY_LINK'))::int AS copies
      FROM "usage_events"
      WHERE "createdAt" >= ${from.toISOString()}::timestamp
        AND "createdAt" < ${to.toISOString()}::timestamp
      GROUP BY 1`,
  ]);

  const svgIds = [
    ...new Set([...topRows, ...topViewedRows, ...topCopiedRows].map((row) => row.svgFileId)),
  ];
  const svgFiles = await prisma.svgFile.findMany({
    where: { id: { in: svgIds } },
    select: { id: true, slug: true, title: true, cdnUrl: true },
  });
  const svgMap = new Map(svgFiles.map((item) => [item.id, item]));
  const withIcons = (rows: typeof topRows) =>
    rows.map((row) => ({ count: row._count._all, svgFile: svgMap.get(row.svgFileId) ?? null }));

  const countOf = (rows: typeof eventBreakdownRows, type: EventType) =>
    rows.find((row) => row.eventType === type)?._count._all ?? 0;

  const byDay = new Map(dailyRows.map((row) => [row.day, row]));
  const daily: Array<{ day: string; views: number; copies: number }> = [];
  const lastDay = utcDay(new Date(to.getTime() - 1));
  for (let time = Date.parse(utcDay(from)); utcDay(new Date(time)) <= lastDay; time += DAY) {
    const day = utcDay(new Date(time));
    daily.push(byDay.get(day) ?? { day, views: 0, copies: 0 });
  }

  return {
    totalEvents: eventBreakdownRows.reduce((sum, row) => sum + row._count._all, 0),
    views: countOf(eventBreakdownRows, EventType.VIEW),
    copies: countOf(eventBreakdownRows, EventType.COPY_LINK),
    previous: {
      totalEvents: previousRows.reduce((sum, row) => sum + row._count._all, 0),
      views: countOf(previousRows, EventType.VIEW),
      copies: countOf(previousRows, EventType.COPY_LINK),
    },
    daily,
    eventBreakdown: eventBreakdownRows.map((row) => ({
      eventType: row.eventType,
      count: row._count._all,
    })),
    topSvgFiles: withIcons(topRows),
    topViewed: withIcons(topViewedRows),
    topCopied: withIcons(topCopiedRows),
    countries: {
      items: countryRows.map((row) => ({ name: row.country as string, count: row._count._all })),
      unknown: unknownCountries,
    },
    referrers: {
      items: referrerRows.map((row) => ({ name: row.referrer as string, count: row._count._all })),
      unknown: unknownReferrers,
    },
    range: { from: from.toISOString(), to: to.toISOString() },
  };
};

export const usageEventService = {
  listUsageEvents,
  getUsageSummary,
};
