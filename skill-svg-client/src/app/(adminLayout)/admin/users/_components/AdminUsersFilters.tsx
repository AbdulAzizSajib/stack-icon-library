"use client";

import { Search } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import type { IUserListQuery } from "@/types/user.types";

const selectClass = "h-10 rounded-xl border border-border/70 bg-background px-3 text-sm";

export function AdminUsersFilters({
    query,
    onChange,
}: {
    query: IUserListQuery;
    onChange: (next: Partial<IUserListQuery>) => void;
}) {
    const [search, setSearch] = useState(query.search ?? "");

    return (
        <div className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-background/80 p-4 lg:flex-row lg:items-center">
            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    onChange({ search: search.trim() || undefined });
                }}
                className="flex flex-1 items-center gap-2"
            >
                <div className="relative min-w-0 flex-1">
                    <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                        type="search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search by name or email"
                        aria-label="Search by name or email"
                        className="h-10 w-full rounded-xl border border-border/70 bg-background pl-10 pr-3 text-sm outline-none focus:border-primary"
                    />
                </div>
                <Button type="submit" variant="outline" className="h-10">
                    Search
                </Button>
            </form>

            <div className="grid grid-cols-2 gap-2">
                <select
                    aria-label="Role"
                    value={query.role ?? ""}
                    onChange={(e) =>
                        onChange({ role: (e.target.value as IUserListQuery["role"]) || undefined })
                    }
                    className={selectClass}
                >
                    <option value="">All roles</option>
                    <option value="ADMIN">Admins</option>
                    <option value="USER">Users</option>
                </select>
                <select
                    aria-label="Email verification"
                    value={query.verified ?? ""}
                    onChange={(e) =>
                        onChange({ verified: (e.target.value as IUserListQuery["verified"]) || undefined })
                    }
                    className={selectClass}
                >
                    <option value="">Any email status</option>
                    <option value="true">Verified</option>
                    <option value="false">Not verified</option>
                </select>
            </div>
        </div>
    );
}
