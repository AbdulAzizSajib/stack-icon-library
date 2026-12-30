import { HydrationBoundary, dehydrate } from "@tanstack/react-query";

import { queryKeys } from "@/config/queryKeys";
import { getQueryClient } from "@/lib/get-query-client";
import { getUsageSummaryAction } from "@/services/usage-events/summary.action";

import AnalyticsClient from "./_components/AnalyticsClient";
import { parseDays } from "./_components/ranges";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function AnalyticsPage({ searchParams }: { searchParams: SearchParams }) {
    const { days: value } = await searchParams;
    const days = parseDays(typeof value === "string" ? value : null);

    const queryClient = getQueryClient();

    await queryClient.prefetchQuery({
        queryKey: queryKeys.usage.summary(days),
        queryFn: () => getUsageSummaryAction(days),
    });

    return (
        <HydrationBoundary state={dehydrate(queryClient)}>
            <AnalyticsClient />
        </HydrationBoundary>
    );
}
