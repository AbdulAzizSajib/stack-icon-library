/* eslint-disable @typescript-eslint/no-explicit-any */
"use server";

import { endpoints } from "@/config/endpoints";
import { httpClient } from "@/lib/axios/httpClient";
import type { ApiErrorResponse, ApiResponse } from "@/types/api.types";

export const revokeUserSessionsAction = async (
    id: string,
): Promise<ApiResponse<{ revoked: number }> | ApiErrorResponse> => {
    try {
        return await httpClient.post<{ revoked: number }>(endpoints.users.revokeSessions(id), {});
    } catch (error: any) {
        return {
            success: false,
            message: error?.response?.data?.message ?? `Sign-out failed: ${error.message}`,
        };
    }
};
