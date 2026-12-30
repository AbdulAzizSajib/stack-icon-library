import type { IUserListQuery } from "@/types/user.types";

/** Reads the list query from the URL, ignoring values the API would reject. */
export function parseUserQuery(get: (key: string) => string | null): IUserListQuery {
    const page = Number(get("page"));
    const role = get("role");
    const verified = get("verified");

    return {
        page: Number.isInteger(page) && page > 0 ? page : 1,
        limit: 20,
        search: get("search") || undefined,
        role: role === "ADMIN" || role === "USER" ? role : undefined,
        verified: verified === "true" || verified === "false" ? verified : undefined,
    };
}
