"use client";

import { useRouter, useSearchParams } from "next/navigation";

import { PageHero } from "@/components/admin/admin-shell";
import { Button } from "@/components/ui/button";
import { usePendingRequestCount, useRequestSvgList } from "@/hooks/useRequestSvg";
import type { IRequestSvgListQuery } from "@/types/request-svg.types";

import { AdminRequestsFilters } from "./AdminRequestsFilters";
import { AdminRequestsTable } from "./AdminRequestsTable";
import { parseRequestQuery } from "./parseRequestQuery";

export default function AdminRequestsClient() {
    const router = useRouter();
    const searchParams = useSearchParams();

    const query = parseRequestQuery((key) => searchParams.get(key));
    const { data, isPending, isError, isFetching, refetch } = useRequestSvgList(query);
    const pendingCount = usePendingRequestCount();

    const updateUrl = (next: Partial<IRequestSvgListQuery>) => {
        const params = new URLSearchParams(searchParams.toString());
        for (const [key, value] of Object.entries(next)) {
            if (value === undefined || value === "") {
                params.delete(key);
            } else {
                params.set(key, String(value));
            }
        }
        router.push(`/admin/requests?${params.toString()}`);
    };

    return (
        <>
            <PageHero
                eyebrow="Icon requests"
                title="Icons users are asking for"
                description="Review pending requests from the public catalog, then mark them as added once the matching SVG is published."
                actions={
                    pendingCount === undefined ? null : (
                        <p className="rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-sm font-semibold text-amber-700 dark:text-amber-400">
                            {pendingCount} pending
                        </p>
                    )
                }
            />

            <AdminRequestsFilters
                query={query}
                onChange={(next) => updateUrl({ ...next, page: 1 })}
            />

            {isError ? (
                <div role="alert" className="flex flex-wrap items-center gap-3 text-sm">
                    <p className="text-destructive">Requests could not be loaded.</p>
                    <Button variant="outline" size="sm" onClick={() => refetch()}>
                        Try again
                    </Button>
                </div>
            ) : (
                <AdminRequestsTable
                    items={data?.data ?? []}
                    total={data?.meta?.total ?? 0}
                    loading={isPending}
                    fetching={isFetching}
                    page={query.page ?? 1}
                    totalPages={data?.meta?.totalPages ?? 1}
                    onPageChange={(page) => updateUrl({ page })}
                />
            )}
        </>
    );
}
