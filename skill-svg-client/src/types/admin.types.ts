import type { Visibility } from "./auth.types";

export interface IAdminOverview {
    icons: {
        total: number;
        public: number;
        unlisted: number;
        private: number;
        addedLast30Days: number;
    };
    viewsLast30Days: number;
    copiesLast30Days: number;
    pendingRequests: number;
    users: number;
    recentIcons: Array<{
        id: string;
        slug: string;
        title: string | null;
        cdnUrl: string;
        visibility: Visibility;
        createdAt: string;
    }>;
    recentRequests: Array<{ id: string; name: string; createdAt: string }>;
}
