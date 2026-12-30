import type { IAuthUser, UserRole } from "./auth.types";

export type IUser = IAuthUser;

export interface ICreateAdminPayload {
    password: string;
    admin: {
        name: string;
        email: string;
        contactNumber?: string;
        profilePhoto?: string;
    };
}

export interface IAdminUser {
    id: string;
    name: string;
    email: string;
    emailVerified: boolean;
    image: string | null;
    phone: string | null;
    role: UserRole;
    createdAt: string;
    lastActiveAt: string | null;
}

export interface IUserListQuery {
    page?: number;
    limit?: number;
    search?: string;
    role?: UserRole;
    verified?: "true" | "false";
}

export interface IUserStats {
    total: number;
    admins: number;
    verified: number;
    joinedLast30Days: number;
}

export interface IUpdateProfilePayload {
    name?: string;
    phone?: string;
    profilePhoto?: File;
}
