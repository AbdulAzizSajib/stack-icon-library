"use server";

import { endpoints } from "@/config/endpoints";
import { httpClient } from "@/lib/axios/httpClient";
import type { IUsageSummary } from "@/types/usage-event.types";

/** Usage over the last `days` days, up to now. */
export const getUsageSummaryAction = async (days: number) => {
    const to = new Date();
    const from = new Date(to.getTime() - days * 24 * 60 * 60 * 1000);

    return httpClient.get<IUsageSummary>(endpoints.usageEvents.summary, {
        params: { from: from.toISOString(), to: to.toISOString() },
    });
};
