"use client";

import { Layers, Upload } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

import { PageHero } from "@/components/admin/admin-shell";
import { Button } from "@/components/ui/button";
import { useSvgList } from "@/hooks/useSvg";
import type { ISvgListQuery } from "@/types/svg.types";

import { AdminSvgFilters } from "./AdminSvgFilters";
import { AdminSvgTable } from "./AdminSvgTable";
import { parseSvgQuery } from "./parseSvgQuery";
import { PasteBulkPanel } from "./PasteBulkPanel";
import { UploadSvgPanel } from "./UploadSvgPanel";

type Panel = "upload" | "pasteBulk" | null;

export default function AdminSvgClient() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [panel, setPanel] = useState<Panel>(null);

    const query = parseSvgQuery((key) => searchParams.get(key));
    const { data, isPending, isError, isFetching, refetch } = useSvgList(query);

    const updateUrl = (next: Partial<ISvgListQuery>) => {
        const params = new URLSearchParams(searchParams.toString());
        for (const [key, value] of Object.entries(next)) {
            if (value === undefined || value === "") {
                params.delete(key);
            } else {
                params.set(key, String(value));
            }
        }
        router.push(`/admin/svg?${params.toString()}`);
    };

    return (
        <>
            <PageHero
                eyebrow="SVG library"
                title="Manage every SVG in the catalog"
                description="Upload new icons, paste raw SVG markup, and keep titles and visibility up to date."
                actions={
                    <>
                        <Button
                            variant="outline"
                            aria-expanded={panel === "pasteBulk"}
                            onClick={() => setPanel(panel === "pasteBulk" ? null : "pasteBulk")}
                        >
                            <Layers className="size-4" />
                            Bulk Paste
                        </Button>
                        <Button
                            aria-expanded={panel === "upload"}
                            onClick={() => setPanel(panel === "upload" ? null : "upload")}
                        >
                            <Upload className="size-4" />
                            Upload SVG
                        </Button>
                    </>
                }
            />

            {panel === "upload" ? <UploadSvgPanel onClose={() => setPanel(null)} /> : null}
            {panel === "pasteBulk" ? <PasteBulkPanel onClose={() => setPanel(null)} /> : null}

            <AdminSvgFilters
                key={query.search ?? ""}
                query={query}
                onChange={(next) => updateUrl({ ...next, page: 1 })}
            />

            {isError ? (
                <div role="alert" className="flex flex-wrap items-center gap-3 text-sm">
                    <p className="text-destructive">Icons could not be loaded.</p>
                    <Button variant="outline" size="sm" onClick={() => refetch()}>
                        Try again
                    </Button>
                </div>
            ) : (
                <AdminSvgTable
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
