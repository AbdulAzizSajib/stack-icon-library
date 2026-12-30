"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { queryKeys } from "@/config/queryKeys";
import { changeUserRoleAction } from "@/services/users/change-role.action";
import { createAdminAction } from "@/services/users/create-admin.action";
import { listUsersAction } from "@/services/users/list.action";
import { revokeUserSessionsAction } from "@/services/users/revoke-sessions.action";
import { getUserStatsAction } from "@/services/users/stats.action";
import type { UserRole } from "@/types/auth.types";
import type { IUserListQuery } from "@/types/user.types";

// Mutations start the refetch without waiting for it. Waiting could remove a
// deleted row before the row shows its confirmation.
export function useUserList(query: IUserListQuery) {
    return useQuery({
        queryKey: queryKeys.users.list(query),
        queryFn: () => listUsersAction(query),
        staleTime: 30 * 1000,
    });
}

export function useUserStats() {
    return useQuery({
        queryKey: queryKeys.users.stats(),
        queryFn: () => getUserStatsAction(),
        staleTime: 30 * 1000,
    });
}

export function useChangeUserRole() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({ id, role }: { id: string; role: UserRole }) => changeUserRoleAction(id, role),
        onSettled: () => void qc.invalidateQueries({ queryKey: queryKeys.users.all }),
    });
}

export function useRevokeUserSessions() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (id: string) => revokeUserSessionsAction(id),
        onSettled: () => void qc.invalidateQueries({ queryKey: queryKeys.users.all }),
    });
}

export function useCreateAdmin() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: createAdminAction,
        onSuccess: () => void qc.invalidateQueries({ queryKey: queryKeys.users.all }),
    });
}
