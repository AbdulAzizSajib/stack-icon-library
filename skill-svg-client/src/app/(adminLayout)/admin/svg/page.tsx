import { HydrationBoundary, dehydrate } from "@tanstack/react-query";

import { queryKeys } from "@/config/queryKeys";
import { getQueryClient } from "@/lib/get-query-client";
import { listSvgAction } from "@/services/svg/list.action";

import AdminSvgClient from "./_components/AdminSvgClient";
import { parseSvgQuery } from "./_components/parseSvgQuery";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function AdminSvgPage({ searchParams }: { searchParams: SearchParams }) {
    const sp = await searchParams;
    const query = parseSvgQuery((key) => {
        const value = sp[key];
        return typeof value === "string" ? value : null;
    });

    const queryClient = getQueryClient();

    await queryClient.prefetchQuery({
        queryKey: queryKeys.svg.list(query),
        queryFn: () => listSvgAction(query),
    });

    return (
        <HydrationBoundary state={dehydrate(queryClient)}>
            <AdminSvgClient />
        </HydrationBoundary>
    );
}
