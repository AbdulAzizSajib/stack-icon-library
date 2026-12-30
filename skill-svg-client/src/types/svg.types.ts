import type { Visibility } from "./auth.types";

export interface ISvg {
    id: string;
    slug: string;
    title: string | null;
    visibility: Visibility;
    cdnUrl: string;
    /** Not sent by the API; still read by the public catalog as an override. */
    rawUrl?: string;
    fileSize: number;
    isValid: boolean;
    viewCount: number;
    copyCount: number;
    embedCount: number;
    createdAt: string;
    updatedAt: string;
}

export interface ISvgListQuery {
    page?: number;
    limit?: number;
    sortBy?: "title" | "createdAt" | "viewCount" | "copyCount";
    sortOrder?: "asc" | "desc";
    search?: string;
    categoryId?: string;
    tag?: string;
    visibility?: Visibility;
    ownerId?: string;
}

export interface IUploadSvgPayload {
    svg: File;
    title?: string;
    visibility?: Visibility;
}

export interface IPasteBulkItem {
    svgContent: string;
    title?: string;
    visibility?: Visibility;
}

export interface IPasteBulkPayload {
    items: IPasteBulkItem[];
}

export interface IPasteBulkResult {
    total: number;
    successful: number;
    failed: number;
    /** `index` is the position of the item in the submitted list. */
    results: Array<{ index: number; data: ISvg }>;
    errors: Array<{
        index: number;
        error: string;
    }>;
}

export interface IUpdateSvgPayload {
    title?: string;
    visibility?: Visibility;
    svgContent?: string;
}

export type SvgUsageType = "link" | "embed" | "external_embed";

export interface ITrackSvgPayload {
    type: SvgUsageType;
}
