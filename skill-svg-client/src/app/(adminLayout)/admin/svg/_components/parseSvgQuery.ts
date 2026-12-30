import type { ISvgListQuery } from "@/types/svg.types";

const SORT_FIELDS = ["createdAt", "title", "viewCount", "copyCount"] as const;
const VISIBILITIES = ["PUBLIC", "UNLISTED", "PRIVATE"] as const;

/** Reads the list query from the URL, ignoring values the API would reject. */
export function parseSvgQuery(get: (key: string) => string | null): ISvgListQuery {
    const page = Number(get("page"));
    const limit = Number(get("limit"));

    return {
        page: Number.isInteger(page) && page > 0 ? page : 1,
        limit: Number.isInteger(limit) && limit > 0 && limit <= 200 ? limit : 100,
        search: get("search") || undefined,
        visibility: VISIBILITIES.find((v) => v === get("visibility")),
        sortBy: SORT_FIELDS.find((field) => field === get("sortBy")) ?? "createdAt",
        sortOrder: get("sortOrder") === "asc" ? "asc" : "desc",
    };
}
