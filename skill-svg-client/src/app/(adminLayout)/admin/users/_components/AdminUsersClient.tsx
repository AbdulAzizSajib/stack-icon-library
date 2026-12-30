"use client";

import { CalendarPlus, Shield, UserPlus, UserRoundCheck, Users } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

import { PageHero, StatGrid } from "@/components/admin/admin-shell";
import { Button } from "@/components/ui/button";
import { useUserList, useUserStats } from "@/hooks/useUsers";
import type { IUserListQuery } from "@/types/user.types";

import { AdminUsersFilters } from "./AdminUsersFilters";
import { AdminUsersTable } from "./AdminUsersTable";
import { CreateAdminPanel } from "./CreateAdminPanel";
import { parseUserQuery } from "./parseUserQuery";

export default function AdminUsersClient({ currentUserId }: { currentUserId?: string }) {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [creating, setCreating] = useState(false);

    const query = parseUserQuery((key) => searchParams.get(key));
    const list = useUserList(query);
    const stats = useUserStats();

    const updateUrl = (next: Partial<IUserListQuery>) => {
        const params = new URLSearchParams(searchParams.toString());
        for (const [key, value] of Object.entries(next)) {
            if (value === undefined || value === "") {
                params.delete(key);
            } else {
                params.set(key, String(value));
            }
        }
        router.push(`/admin/users?${params.toString()}`);
    };

    const counts = stats.data?.data;
    const show = (value?: number) => value?.toLocaleString("en-US") ?? "—";
    const statHint = (hint: string) => (stats.isError ? "Could not load" : hint);

    return (
        <>
            <PageHero
                eyebrow="Users"
                title="People with an account"
                description="See who can sign in, who has administrator access, and change or end that access."
                actions={
                    <Button onClick={() => setCreating((open) => !open)} aria-expanded={creating}>
                        <UserPlus className="size-4" />
                        Add admin
                    </Button>
                }
            />

            <StatGrid
                items={[
                    { label: "Total users", value: show(counts?.total), hint: statHint("All accounts"), icon: Users, tone: "info" },
                    { label: "Admins", value: show(counts?.admins), hint: statHint("Can open this area"), icon: Shield, tone: "warning" },
                    { label: "Verified", value: show(counts?.verified), hint: statHint("Email confirmed"), icon: UserRoundCheck, tone: "positive" },
                    { label: "New users", value: show(counts?.joinedLast30Days), hint: statHint("Joined in the last 30 days"), icon: CalendarPlus },
                ]}
            />

            {creating ? <CreateAdminPanel onClose={() => setCreating(false)} /> : null}

            <AdminUsersFilters
                key={query.search ?? ""}
                query={query}
                onChange={(next) => updateUrl({ ...next, page: 1 })}
            />

            <AdminUsersTable
                users={list.data?.data ?? []}
                total={list.data?.meta?.total ?? 0}
                page={query.page ?? 1}
                totalPages={list.data?.meta?.totalPages ?? 1}
                loading={list.isPending}
                error={list.isError}
                currentUserId={currentUserId}
                onRetry={() => list.refetch()}
                onPageChange={(page) => updateUrl({ page })}
            />
        </>
    );
}
