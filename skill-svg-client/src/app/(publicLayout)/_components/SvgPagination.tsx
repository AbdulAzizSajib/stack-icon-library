"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";

export function SvgPagination({
    page,
    totalPages,
    getHref,
    onChange,
}: {
    page: number;
    totalPages: number;
    getHref: (page: number) => string;
    onChange: (page: number) => void;
}) {
    if (totalPages <= 1) return null;

    // Real links, so crawlers can reach the icons on later pages.
    const pageButton = (target: number, label: ReactNode) =>
        target < 1 || target > totalPages ? (
            <Button variant="outline" className="h-10 px-4" disabled>
                {label}
            </Button>
        ) : (
            <Button asChild variant="outline" className="h-10 px-4">
                <Link
                    href={getHref(target)}
                    prefetch={false}
                    onNavigate={(event) => {
                        event.preventDefault();
                        onChange(target);
                    }}
                >
                    {label}
                </Link>
            </Button>
        );

    return (
        <nav aria-label="Pagination" className="flex items-center justify-center gap-3">
            {pageButton(
                page - 1,
                <>
                    <ChevronLeft className="size-4" />
                    Previous
                </>
            )}
            <span className="text-sm text-muted-foreground">
                Page {page} of {totalPages}
            </span>
            {pageButton(
                page + 1,
                <>
                    Next
                    <ChevronRight className="size-4" />
                </>
            )}
        </nav>
    );
}
