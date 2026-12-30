import type { IRequestSvgListQuery } from "@/types/request-svg.types";

/** Reads the list query from the URL, ignoring values the API would reject. */
export function parseRequestQuery(get: (key: string) => string | null): IRequestSvgListQuery {
    const page = Number(get("page"));
    const limit = Number(get("limit"));
    const status = get("status");

    return {
        page: Number.isInteger(page) && page > 0 ? page : 1,
        limit: Number.isInteger(limit) && limit > 0 && limit <= 100 ? limit : 50,
        status: status === "PENDING" || status === "ADDED" ? status : undefined,
        search: get("search") || undefined,
    };
}
