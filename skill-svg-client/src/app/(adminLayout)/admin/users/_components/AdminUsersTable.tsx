"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

import { SectionCard } from "@/components/admin/admin-shell";
import { Button } from "@/components/ui/button";
import type { IAdminUser } from "@/types/user.types";

import { AdminUsersRow } from "./AdminUsersRow";

export function AdminUsersTable({
    users,
    total,
    page,
    totalPages,
    loading,
    error,
    currentUserId,
    onRetry,
    onPageChange,
}: {
    users: IAdminUser[];
    total: number;
    page: number;
    totalPages: number;
    loading: boolean;
    error: boolean;
    currentUserId?: string;
    onRetry: () => void;
    onPageChange: (page: number) => void;
}) {
    return (
        <SectionCard
            title="Accounts"
            description={loading || error ? undefined : `${total} ${total === 1 ? "user" : "users"} found`}
        >
            {loading ? (
                <div className="space-y-2" role="status" aria-label="Loading users">
                    {Array.from({ length: 5 }).map((_, i) => (
                        <div key={i} className="h-16 animate-pulse rounded-xl border border-border/70 bg-muted/30" />
                    ))}
                </div>
            ) : error ? (
                <div role="alert" className="space-y-3 rounded-xl border border-dashed border-border/70 p-8 text-center text-sm">
                    <p>Users could not be loaded.</p>
                    <Button variant="outline" onClick={onRetry}>
                        Try again
                    </Button>
                </div>
            ) : users.length === 0 ? (
                <p className="rounded-xl border border-dashed border-border/70 bg-muted/20 p-8 text-center text-sm text-muted-foreground">
                    No users match the current filters.
                </p>
            ) : (
                <ul className="divide-y divide-border/70 rounded-xl border border-border/70">
                    {users.map((user) => (
                        <AdminUsersRow key={user.id} user={user} isSelf={user.id === currentUserId} />
                    ))}
                </ul>
            )}

            {!loading && !error && totalPages > 1 ? (
                <div className="mt-4 flex items-center justify-center gap-3">
                    <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
                        <ChevronLeft className="size-4" />
                        Previous
                    </Button>
                    <span className="text-sm text-muted-foreground">
                        Page {page} of {totalPages}
                    </span>
                    <Button
                        variant="outline"
                        size="sm"
                        disabled={page >= totalPages}
                        onClick={() => onPageChange(page + 1)}
                    >
                        Next
                        <ChevronRight className="size-4" />
                    </Button>
                </div>
            ) : null}
        </SectionCard>
    );
}
