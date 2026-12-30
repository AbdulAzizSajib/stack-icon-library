import { HydrationBoundary, dehydrate } from "@tanstack/react-query";

import { queryKeys } from "@/config/queryKeys";
import { getQueryClient } from "@/lib/get-query-client";
import { getAdminOverviewAction } from "@/services/admin/overview.action";

import DashboardClient from "./_components/DashboardClient";

// Always current: the figures depend on the signed-in admin's session.
export const dynamic = "force-dynamic";

export default async function DashboardPage() {
    const queryClient = getQueryClient();

    await queryClient.prefetchQuery({
        queryKey: queryKeys.admin.overview(),
        queryFn: () => getAdminOverviewAction(),
    });

    return (
        <HydrationBoundary state={dehydrate(queryClient)}>
            <DashboardClient />
        </HydrationBoundary>
    );
}
