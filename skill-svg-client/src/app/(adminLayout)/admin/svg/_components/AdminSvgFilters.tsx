"use client";

import { Search } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import type { ISvgListQuery } from "@/types/svg.types";

import { VISIBILITY_OPTIONS } from "./visibility";

const SORT_OPTIONS = [
    { value: "createdAt:desc", label: "Newest first" },
    { value: "createdAt:asc", label: "Oldest first" },
    { value: "title:asc", label: "Title A to Z" },
    { value: "title:desc", label: "Title Z to A" },
    { value: "viewCount:desc", label: "Most viewed" },
    { value: "viewCount:asc", label: "Least viewed" },
    { value: "copyCount:desc", label: "Most copied" },
    { value: "copyCount:asc", label: "Least copied" },
];

export function AdminSvgFilters({
    query,
    onChange,
}: {
    query: ISvgListQuery;
    onChange: (next: Partial<ISvgListQuery>) => void;
}) {
    const [search, setSearch] = useState(query.search ?? "");

    return (
        <div className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-background/80 p-4 xl:flex-row xl:items-center">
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
                        placeholder="Search by title or slug"
                        aria-label="Search by title or slug"
                        className="h-10 w-full rounded-xl border border-border/70 bg-background pl-10 pr-3 text-sm outline-none focus:border-primary"
                    />
                </div>
                <Button type="submit" variant="outline" className="h-10">
                    Search
                </Button>
            </form>

            <div className="flex flex-wrap items-center gap-2">
                {[{ value: undefined, label: "All" }, ...VISIBILITY_OPTIONS].map((v) => {
                    const active = v.value === query.visibility;
                    return (
                        <button
                            key={v.label}
                            type="button"
                            aria-pressed={active}
                            onClick={() => onChange({ visibility: v.value })}
                            className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                                active
                                    ? "border-primary bg-primary/10 text-primary"
                                    : "border-border/70 text-muted-foreground hover:border-primary/40 hover:text-foreground"
                            }`}
                        >
                            {v.label}
                        </button>
                    );
                })}
                <select
                    aria-label="Sort by"
                    value={`${query.sortBy}:${query.sortOrder}`}
                    onChange={(e) => {
                        const [sortBy, sortOrder] = e.target.value.split(":");
                        onChange({
                            sortBy: sortBy as ISvgListQuery["sortBy"],
                            sortOrder: sortOrder as ISvgListQuery["sortOrder"],
                        });
                    }}
                    className="h-10 rounded-xl border border-border/70 bg-background px-3 text-sm"
                >
                    {SORT_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </select>
            </div>
        </div>
    );
}
