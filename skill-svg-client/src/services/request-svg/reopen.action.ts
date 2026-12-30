/* eslint-disable @typescript-eslint/no-explicit-any */
"use server";

import { endpoints } from "@/config/endpoints";
import { httpClient } from "@/lib/axios/httpClient";
import type { ApiErrorResponse, ApiResponse } from "@/types/api.types";

export const reopenRequestSvgAction = async (
    id: string,
): Promise<ApiResponse<unknown> | ApiErrorResponse> => {
    try {
        return await httpClient.patch(endpoints.requestsvg.reopen(id), {});
    } catch (error: any) {
        return {
            success: false,
            message: error?.response?.status === 404
                ? "This request no longer exists."
                : error?.response?.data?.message ?? `Reopen failed: ${error.message}`,
        };
    }
};
