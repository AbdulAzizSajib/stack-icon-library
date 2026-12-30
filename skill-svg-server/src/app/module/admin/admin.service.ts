import { EventType, RequestStatus, Visibility } from "../../../generated/prisma/enums";
import { prisma } from "../../lib/prisma";

const getOverview = async () => {
  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const recent = { createdAt: { gte: since } };

  const [byVisibility, addedLast30Days, views, copies, pendingRequests, users, icons, requests] =
    await Promise.all([
      prisma.svgFile.groupBy({ by: ["visibility"], _count: { _all: true } }),
      prisma.svgFile.count({ where: recent }),
      prisma.usageEvent.count({ where: { ...recent, eventType: EventType.VIEW } }),
      prisma.usageEvent.count({ where: { ...recent, eventType: EventType.COPY_LINK } }),
      prisma.requestSvg.count({ where: { status: RequestStatus.PENDING } }),
      prisma.user.count(),
      prisma.svgFile.findMany({
        orderBy: { createdAt: "desc" },
        take: 5,
        select: { id: true, slug: true, title: true, cdnUrl: true, visibility: true, createdAt: true },
      }),
      prisma.requestSvg.findMany({
        where: { status: RequestStatus.PENDING },
        orderBy: { createdAt: "desc" },
        take: 5,
        select: { id: true, name: true, createdAt: true },
      }),
    ]);

  const countOf = (visibility: Visibility) =>
    byVisibility.find((row) => row.visibility === visibility)?._count._all ?? 0;

  return {
    icons: {
      total: byVisibility.reduce((sum, row) => sum + row._count._all, 0),
      public: countOf(Visibility.PUBLIC),
      unlisted: countOf(Visibility.UNLISTED),
      private: countOf(Visibility.PRIVATE),
      addedLast30Days,
    },
    viewsLast30Days: views,
    copiesLast30Days: copies,
    pendingRequests,
    users,
    recentIcons: icons,
    recentRequests: requests,
  };
};

export const adminService = { getOverview };
