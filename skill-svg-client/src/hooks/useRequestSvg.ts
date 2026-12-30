"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { queryKeys } from "@/config/queryKeys";
import { deleteRequestSvgAction } from "@/services/request-svg/delete.action";
import { listRequestSvgAction } from "@/services/request-svg/list.action";
import { markRequestSvgAddedAction } from "@/services/request-svg/mark-added.action";
import { reopenRequestSvgAction } from "@/services/request-svg/reopen.action";
import type { IRequestSvgListQuery } from "@/types/request-svg.types";

// Mutations start the refetch without waiting for it. Waiting could remove a
// deleted row before the row shows its confirmation.
export function useRequestSvgList(query: IRequestSvgListQuery = {}) {
    return useQuery({
        queryKey: queryKeys.requestSvg.list(query),
        queryFn: () => listRequestSvgAction(query),
        staleTime: 30 * 1000,
        refetchOnWindowFocus: "always",
    });
}

/** Counts pending requests, whatever filters the page uses. */
export function usePendingRequestCount() {
    const { data } = useRequestSvgList({ page: 1, limit: 1, status: "PENDING" });
    return data?.meta?.total;
}

const ACTIONS = {
    markAdded: markRequestSvgAddedAction,
    reopen: reopenRequestSvgAction,
    delete: deleteRequestSvgAction,
};

export function useRequestSvgAction(action: keyof typeof ACTIONS) {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (id: string) => ACTIONS[action](id),
        // Also after a failure: the request may have been deleted elsewhere.
        onSettled: () => void qc.invalidateQueries({ queryKey: queryKeys.requestSvg.lists() }),
    });
}
