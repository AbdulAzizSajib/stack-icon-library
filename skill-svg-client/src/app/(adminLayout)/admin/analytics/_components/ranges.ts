export const RANGES = [7, 30, 90] as const;

export const parseDays = (value: string | null): number =>
    RANGES.find((days) => String(days) === value) ?? 30;

/**
 * The UTC day on which the site's own pages stopped counting as views and
 * copies started being recorded. Set this to the day the change is deployed.
 */
export const TRACKING_CHANGED_ON = "2026-12-30";
