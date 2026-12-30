import type { IRequestSvgListQuery } from "@/types/request-svg.types";
import type { ISvgListQuery } from "@/types/svg.types";
import type { IUserListQuery } from "@/types/user.types";

export const queryKeys = {
    svg: {
        all: ["svg"] as const,
        lists: () => [...queryKeys.svg.all, "list"] as const,
        list: (query: ISvgListQuery) => [...queryKeys.svg.lists(), query] as const,
        details: () => [...queryKeys.svg.all, "detail"] as const,
        detail: (slug: string) => [...queryKeys.svg.details(), slug] as const,
    },
    categories: {
        all: ["categories"] as const,
        list: (query: object = {}) => [...queryKeys.categories.all, "list", query] as const,
        detail: (slug: string) => [...queryKeys.categories.all, "detail", slug] as const,
    },
    tags: {
        all: ["tags"] as const,
        list: (query: object = {}) => [...queryKeys.tags.all, "list", query] as const,
        detail: (slug: string) => [...queryKeys.tags.all, "detail", slug] as const,
    },
    requestSvg: {
        all: ["request-svg"] as const,
        lists: () => [...queryKeys.requestSvg.all, "list"] as const,
        list: (query: IRequestSvgListQuery) => [...queryKeys.requestSvg.lists(), query] as const,
    },
    usage: {
        summary: (days: number) => ["usage", "summary", days] as const,
    },
    admin: {
        overview: () => ["admin", "overview"] as const,
    },
    users: {
        all: ["users"] as const,
        list: (query: IUserListQuery) => [...queryKeys.users.all, "list", query] as const,
        stats: () => [...queryKeys.users.all, "stats"] as const,
    },
} as const;
