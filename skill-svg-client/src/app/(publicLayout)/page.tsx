import type { Metadata } from "next";
import { HydrationBoundary, dehydrate } from "@tanstack/react-query";

import { queryKeys } from "@/config/queryKeys";
import { getQueryClient } from "@/lib/get-query-client";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, SITE_URL } from "@/lib/seo";
import { listSvgAction } from "@/services/svg/list.action";
import type { ISvgListQuery } from "@/types/svg.types";

import SvgBrowseClient from "./_components/SvgBrowseClient";

const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
    description: SITE_DESCRIPTION,
    potentialAction: {
        "@type": "SearchAction",
        target: {
            "@type": "EntryPoint",
            urlTemplate: `${SITE_URL}/?search={search_term_string}`,
        },
        "query-input": "required name=search_term_string",
    },
};

const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/apple-icon.png`,
};

type SearchParams = Promise<{
    page?: string;
    limit?: string;
    sortBy?: string;
    sortOrder?: string;
    search?: string;
    categoryId?: string;
    tag?: string;
    visibility?: string;
}>;

function parseQuery(sp: Awaited<SearchParams>): ISvgListQuery {
    return {
        page: sp.page ? Number(sp.page) : 1,
        limit: sp.limit ? Number(sp.limit) : 500,
        sortBy: (sp.sortBy as ISvgListQuery["sortBy"]) ?? "title",
        sortOrder: (sp.sortOrder as ISvgListQuery["sortOrder"]) ?? "asc",
        search: sp.search || undefined,
        categoryId: sp.categoryId || undefined,
        tag: sp.tag || undefined,
        visibility: (sp.visibility as ISvgListQuery["visibility"]) ?? "PUBLIC",
    };
}

export async function generateMetadata({
    searchParams,
}: {
    searchParams: SearchParams;
}): Promise<Metadata> {
    const sp = await searchParams;

    // Search and filter results are endless variations of the same catalog.
    if (sp.search || sp.categoryId || sp.tag) {
        return { title: SITE_TITLE, robots: { index: false, follow: true } };
    }

    const page = Number(sp.page);
    if (Number.isInteger(page) && page > 1) {
        return {
            title: `${SITE_TITLE} – Page ${page}`,
            alternates: { canonical: `/?page=${page}` },
        };
    }

    return { title: SITE_TITLE, alternates: { canonical: "/" } };
}

export default async function BrowsePage({ searchParams }: { searchParams: SearchParams }) {
    const sp = await searchParams;
    const query = parseQuery(sp);

    const queryClient = getQueryClient();

    await queryClient.prefetchQuery({
        queryKey: queryKeys.svg.list(query),
        queryFn: () => listSvgAction(query),
    });

    return (
        <HydrationBoundary state={dehydrate(queryClient)}>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
            />
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
            />
            <SvgBrowseClient />
        </HydrationBoundary>
    );
}
