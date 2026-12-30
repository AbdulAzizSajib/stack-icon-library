"use client";

import { Check, RotateCcw, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { useRequestSvgAction } from "@/hooks/useRequestSvg";
import { cn } from "@/lib/utils";
import type { IRequestSvg } from "@/types/request-svg.types";

// A fixed locale and time zone keep the server and browser output identical.
const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
    });

export function AdminRequestsRow({ request }: { request: IRequestSvg }) {
    const [confirming, setConfirming] = useState(false);
    const markAdded = useRequestSvgAction("markAdded");
    const reopen = useRequestSvgAction("reopen");
    const remove = useRequestSvgAction("delete");
    const pending = markAdded.isPending || reopen.isPending || remove.isPending;
    const isAdded = request.status === "ADDED";

    const run = (mutation: typeof markAdded, message: string) =>
        mutation.mutate(request.id, {
            onSuccess: (res) => {
                if (res.success) {
                    toast.success(message);
                } else {
                    toast.error(res.message);
                }
            },
            onError: () => toast.error("Something went wrong. Try again."),
        });

    return (
        <li className="grid gap-3 px-4 py-3 text-sm lg:grid-cols-[minmax(0,1fr)_minmax(0,16rem)_auto] lg:items-center">
            <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium break-words">{request.name}</span>
                    <span
                        className={cn(
                            "rounded-full border px-2.5 py-0.5 text-xs font-semibold",
                            isAdded
                                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                                : "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400",
                        )}
                    >
                        {isAdded ? "Added" : "Pending"}
                    </span>
                </div>
                {request.matchingIcon ? (
                    <Link
                        href={`/admin/svg?search=${encodeURIComponent(request.matchingIcon.slug)}`}
                        className="text-primary underline underline-offset-4"
                    >
                        Already in the library: {request.matchingIcon.title || request.matchingIcon.slug}
                    </Link>
                ) : null}
            </div>

            <p className="text-xs break-all text-muted-foreground">
                {formatDate(request.createdAt)}
                {request.country ? ` · ${request.country}` : ""}
                {request.ip ? ` · ${request.ip}` : ""}
            </p>

            {confirming ? (
                <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                    <p>Delete this request?</p>
                    <Button size="sm" variant="outline" disabled={pending} onClick={() => setConfirming(false)}>
                        Cancel
                    </Button>
                    <Button
                        size="sm"
                        variant="destructive"
                        disabled={pending}
                        onClick={() => run(remove, `Deleted the request for ${request.name}`)}
                    >
                        {remove.isPending ? "Deleting..." : "Delete request"}
                    </Button>
                </div>
            ) : (
                <div className="flex flex-wrap gap-2 lg:justify-end">
                    {isAdded ? (
                        <Button
                            size="sm"
                            variant="outline"
                            disabled={pending}
                            onClick={() => run(reopen, `${request.name} is pending again`)}
                        >
                            <RotateCcw className="size-3.5" />
                            Reopen
                        </Button>
                    ) : (
                        <Button
                            size="sm"
                            variant="outline"
                            disabled={pending}
                            onClick={() => run(markAdded, `Marked ${request.name} as added`)}
                        >
                            <Check className="size-3.5" />
                            Mark added
                        </Button>
                    )}
                    <Button
                        size="sm"
                        variant="outline"
                        disabled={pending}
                        onClick={() => setConfirming(true)}
                        className="text-destructive hover:text-destructive"
                    >
                        <Trash2 className="size-3.5" />
                        Delete
                    </Button>
                </div>
            )}
        </li>
    );
}
