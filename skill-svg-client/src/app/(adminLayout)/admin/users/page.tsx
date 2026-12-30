import { HydrationBoundary, dehydrate } from "@tanstack/react-query";

import { queryKeys } from "@/config/queryKeys";
import { getQueryClient } from "@/lib/get-query-client";
import { listUsersAction } from "@/services/users/list.action";
import { getUserInfo } from "@/services/users/me.action";
import { getUserStatsAction } from "@/services/users/stats.action";

import AdminUsersClient from "./_components/AdminUsersClient";
import { parseUserQuery } from "./_components/parseUserQuery";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function AdminUsersPage({ searchParams }: { searchParams: SearchParams }) {
    const sp = await searchParams;
    const query = parseUserQuery((key) => {
        const value = sp[key];
        return typeof value === "string" ? value : null;
    });

    const queryClient = getQueryClient();

    const [me] = await Promise.all([
        getUserInfo(),
        queryClient.prefetchQuery({
            queryKey: queryKeys.users.list(query),
            queryFn: () => listUsersAction(query),
        }),
        queryClient.prefetchQuery({
            queryKey: queryKeys.users.stats(),
            queryFn: () => getUserStatsAction(),
        }),
    ]);

    return (
        <HydrationBoundary state={dehydrate(queryClient)}>
            <AdminUsersClient currentUserId={me?.id} />
        </HydrationBoundary>
    );
}
