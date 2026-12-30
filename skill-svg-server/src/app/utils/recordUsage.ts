import type { Request } from "express";
import { EventType } from "../../generated/prisma/enums";
import { envVars } from "../config/env";
import { prisma } from "../lib/prisma";

export interface UsageContext {
  country: string | null;
  /** Hostname only; the full URL may contain personal data. */
  referrer: string | null;
  /** The request was made by a page of this site. */
  isOwnPage: boolean;
}

const parseUrl = (value: string | undefined) => {
  try {
    return value ? new URL(value) : null;
  } catch {
    return null;
  }
};

export const getUsageContext = (req: Pick<Request, "headers">): UsageContext => {
  const referrer = parseUrl(req.headers.referer);
  const isLocal =
    envVars.NODE_ENV !== "production" &&
    ["localhost", "127.0.0.1"].includes(referrer?.hostname ?? "");

  return {
    // Set by Vercel; absent on other hosts and in local development.
    country: (req.headers["x-vercel-ip-country"] as string) || null,
    referrer: referrer?.hostname || null,
    isOwnPage:
      isLocal || (!!referrer && referrer.origin === parseUrl(envVars.FRONTEND_URL)?.origin),
  };
};

const COUNTERS = {
  [EventType.VIEW]: "viewCount",
  [EventType.COPY_LINK]: "copyCount",
  [EventType.COPY_EMBED]: "embedCount",
  [EventType.EXTERNAL_EMBED]: "embedCount",
} as const;

/** Records one event per icon. Never throws: tracking must not affect visitors. */
export const recordUsage = async (
  svgFileIds: string[],
  eventType: EventType,
  { country, referrer }: UsageContext,
): Promise<void> => {
  try {
    await prisma.$transaction([
      prisma.svgFile.updateMany({
        where: { id: { in: svgFileIds } },
        data: { [COUNTERS[eventType]]: { increment: 1 } },
      }),
      prisma.usageEvent.createMany({
        data: svgFileIds.map((svgFileId) => ({ svgFileId, eventType, country, referrer })),
      }),
    ]);
  } catch (error) {
    console.error("Failed to record usage:", error);
  }
};
