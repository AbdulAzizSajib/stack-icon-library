"use server";

import { endpoints } from "@/config/endpoints";
import { httpClient } from "@/lib/axios/httpClient";
import type { IAdminUser, IUserListQuery } from "@/types/user.types";

export const listUsersAction = async (query: IUserListQuery = {}) => {
    return httpClient.get<IAdminUser[]>(endpoints.users.list, { params: query });
};
