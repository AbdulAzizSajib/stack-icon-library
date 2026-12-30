import { HydrationBoundary, dehydrate } from "@tanstack/react-query";

import { queryKeys } from "@/config/queryKeys";
import { getQueryClient } from "@/lib/get-query-client";
import { listRequestSvgAction } from "@/services/request-svg/list.action";

import AdminRequestsClient from "./_components/AdminRequestsClient";
import { parseRequestQuery } from "./_components/parseRequestQuery";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function AdminRequestsPage({ searchParams }: { searchParams: SearchParams }) {
    const sp = await searchParams;
    const query = parseRequestQuery((key) => {
        const value = sp[key];
        return typeof value === "string" ? value : null;
    });

    const queryClient = getQueryClient();

    await queryClient.prefetchQuery({
        queryKey: queryKeys.requestSvg.list(query),
        queryFn: () => listRequestSvgAction(query),
    });

    return (
        <HydrationBoundary state={dehydrate(queryClient)}>
            <AdminRequestsClient />
        </HydrationBoundary>
    );
}
