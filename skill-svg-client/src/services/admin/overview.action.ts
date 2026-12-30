"use server";

import { endpoints } from "@/config/endpoints";
import { httpClient } from "@/lib/axios/httpClient";
import type { IAdminOverview } from "@/types/admin.types";

export const getAdminOverviewAction = async () => {
    return httpClient.get<IAdminOverview>(endpoints.admin.overview);
};
