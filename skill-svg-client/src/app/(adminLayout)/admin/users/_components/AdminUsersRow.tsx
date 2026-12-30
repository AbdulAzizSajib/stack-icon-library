"use client";

import { useState } from "react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { useChangeUserRole, useRevokeUserSessions } from "@/hooks/useUsers";
import { cn } from "@/lib/utils";
import type { IAdminUser } from "@/types/user.types";

// A fixed locale and time zone keep the server and browser output identical.
const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
    });

const badge = "rounded-full border px-2.5 py-0.5 text-xs font-semibold";

export function AdminUsersRow({ user, isSelf }: { user: IAdminUser; isSelf: boolean }) {
    const [confirming, setConfirming] = useState<"role" | "sessions" | null>(null);
    const changeRole = useChangeUserRole();
    const revoke = useRevokeUserSessions();

    const isAdmin = user.role === "ADMIN";
    const pending = changeRole.isPending || revoke.isPending;

    const handlers = (message: string) => ({
        onSuccess: (res: { success: boolean; message: string }) => {
            if (res.success) {
                toast.success(message);
                setConfirming(null);
            } else {
                toast.error(res.message);
            }
        },
        onError: () => toast.error("Something went wrong. Try again."),
    });

    const confirm = () => {
        if (confirming === "role") {
            changeRole.mutate(
                { id: user.id, role: isAdmin ? "USER" : "ADMIN" },
                handlers(isAdmin ? `${user.name} is no longer an admin` : `${user.name} is now an admin`),
            );
        } else {
            revoke.mutate(user.id, handlers(`${user.name} was signed out everywhere`));
        }
    };

    const question =
        confirming === "role"
            ? isAdmin
                ? `Remove admin access from ${user.name}? They will be signed out.`
                : `Give ${user.name} full admin access? They will be signed out and must sign in again.`
            : `Sign ${user.name} out on every device?`;

    return (
        <li className="grid gap-3 px-4 py-4 text-sm lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1.6fr)] lg:items-center">
            <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium break-words">{user.name}</span>
                    {isSelf ? <span className="text-muted-foreground">(you)</span> : null}
                    <span
                        className={cn(
                            badge,
                            isAdmin
                                ? "border-primary/30 bg-primary/10 text-primary"
                                : "border-border/70 text-muted-foreground",
                        )}
                    >
                        {isAdmin ? "Admin" : "User"}
                    </span>
                </div>
                <p className="break-all text-muted-foreground">{user.email}</p>
                <p className="text-xs text-muted-foreground">
                    {user.emailVerified ? "Email verified" : "Email not verified"}
                </p>
            </div>

            <dl className="grid grid-cols-[auto_1fr] gap-x-3 text-xs text-muted-foreground">
                <dt>Joined</dt>
                <dd>{formatDate(user.createdAt)}</dd>
                <dt>Last active</dt>
                <dd>{user.lastActiveAt ? formatDate(user.lastActiveAt) : "Unavailable"}</dd>
            </dl>

            {confirming ? (
                <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                    <p className="w-full lg:text-right">{question}</p>
                    <Button size="sm" variant="outline" disabled={pending} onClick={() => setConfirming(null)}>
                        Cancel
                    </Button>
                    <Button size="sm" variant="destructive" disabled={pending} onClick={confirm}>
                        {pending ? "Saving..." : "Confirm"}
                    </Button>
                </div>
            ) : (
                <div className="flex flex-wrap gap-2 lg:justify-end">
                    <Button
                        size="sm"
                        variant="outline"
                        disabled={isSelf}
                        title={isSelf ? "You cannot change your own role" : undefined}
                        onClick={() => setConfirming("role")}
                    >
                        {isAdmin ? "Remove admin" : "Make admin"}
                    </Button>
                    <Button
                        size="sm"
                        variant="outline"
                        disabled={isSelf}
                        title={isSelf ? "Use Logout to end your own session" : undefined}
                        onClick={() => setConfirming("sessions")}
                    >
                        Sign out everywhere
                    </Button>
                </div>
            )}
        </li>
    );
}
