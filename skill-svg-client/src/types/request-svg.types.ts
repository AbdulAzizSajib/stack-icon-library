export type RequestSvgStatus = "PENDING" | "ADDED";

export interface IRequestSvg {
    id: string;
    name: string;
    ip?: string;
    country?: string;
    status: RequestSvgStatus;
    createdAt: string;
    /** An icon already in the library with exactly this name. */
    matchingIcon: { slug: string; title: string | null } | null;
}

export interface IRequestSvgListQuery {
    page?: number;
    limit?: number;
    status?: RequestSvgStatus;
    search?: string;
}
