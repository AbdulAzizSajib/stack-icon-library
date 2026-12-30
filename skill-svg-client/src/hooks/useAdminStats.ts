"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { queryKeys } from "@/config/queryKeys";
import { getAdminOverviewAction } from "@/services/admin/overview.action";
import { getUsageSummaryAction } from "@/services/usage-events/summary.action";

export function useAdminOverview() {
    // No staleTime: other admin pages change these figures.
    return useQuery({
        queryKey: queryKeys.admin.overview(),
        queryFn: () => getAdminOverviewAction(),
    });
}

export function useUsageSummary(days: number) {
    return useQuery({
        queryKey: queryKeys.usage.summary(days),
        queryFn: () => getUsageSummaryAction(days),
        staleTime: 60 * 1000,
        placeholderData: keepPreviousData,
    });
}
