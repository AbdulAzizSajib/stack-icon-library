"use server";

import { endpoints } from "@/config/endpoints";
import { httpClient } from "@/lib/axios/httpClient";
import type { IUserStats } from "@/types/user.types";

export const getUserStatsAction = async () => {
    return httpClient.get<IUserStats>(endpoints.users.stats);
};
