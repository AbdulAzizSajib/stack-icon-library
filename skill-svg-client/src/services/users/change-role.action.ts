/* eslint-disable @typescript-eslint/no-explicit-any */
"use server";

import { endpoints } from "@/config/endpoints";
import { httpClient } from "@/lib/axios/httpClient";
import type { ApiErrorResponse, ApiResponse } from "@/types/api.types";
import type { UserRole } from "@/types/auth.types";
import type { IAdminUser } from "@/types/user.types";

export const changeUserRoleAction = async (
    id: string,
    role: UserRole,
): Promise<ApiResponse<IAdminUser> | ApiErrorResponse> => {
    try {
        return await httpClient.patch<IAdminUser>(endpoints.users.role(id), { role });
    } catch (error: any) {
        return {
            success: false,
            message: error?.response?.data?.message ?? `Role change failed: ${error.message}`,
        };
    }
};
