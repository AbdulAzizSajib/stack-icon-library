import type { SvgUsageType } from "./svg.types";

export interface IUsageEvent {
    id: string;
    svgId: string;
    type: SvgUsageType;
    userId?: string;
    referrer?: string;
    userAgent?: string;
    ip?: string;
    createdAt: string;
}

export interface IUsageEventListQuery {
    page?: number;
    limit?: number;
    sortBy?: "createdAt" | "type";
    sortOrder?: "asc" | "desc";
    svgId?: string;
    type?: SvgUsageType;
    from?: string;
    to?: string;
}

export interface IUsageSummaryQuery {
    from: string;
    to: string;
}

interface IUsageTotals {
    totalEvents: number;
    views: number;
    copies: number;
}

export interface IIconCount {
    count: number;
    svgFile: { id: string; slug: string; title: string | null; cdnUrl: string } | null;
}

export interface INamedCounts {
    items: Array<{ name: string; count: number }>;
    /** Events without a recorded value. */
    unknown: number;
}

export interface IUsageSummary extends IUsageTotals {
    /** The period of equal length just before the range. */
    previous: IUsageTotals;
    daily: Array<{ day: string; views: number; copies: number }>;
    topViewed: IIconCount[];
    topCopied: IIconCount[];
    countries: INamedCounts;
    referrers: INamedCounts;
    range: { from: string; to: string };
}
