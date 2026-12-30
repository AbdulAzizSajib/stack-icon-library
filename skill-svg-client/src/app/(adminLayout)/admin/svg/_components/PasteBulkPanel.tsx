"use client";

import { X } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";

import { SectionCard } from "@/components/admin/admin-shell";
import { Button } from "@/components/ui/button";
import { SVG_BULK_MAX_ITEMS, SVG_MAX_BYTES } from "@/config/constants";
import { usePasteBulk } from "@/hooks/useSvg";
import type { Visibility } from "@/types/auth.types";

import { VISIBILITY_HINT, VISIBILITY_OPTIONS } from "./visibility";

interface BulkItem {
    id: string;
    svgContent: string;
    title: string;
    visibility: Visibility;
    error?: string;
}

const findProblem = (svgContent: string): string | undefined => {
    const content = svgContent.trim();
    if (!content) return "Paste the SVG markup, or remove this item.";
    if (!content.startsWith("<svg")) return "The markup must start with <svg ...>.";
    if (new Blob([content]).size > SVG_MAX_BYTES) return "This SVG is larger than the 2 MB limit.";
    return undefined;
};

export function PasteBulkPanel({ onClose }: { onClose: () => void }) {
    const [items, setItems] = useState<BulkItem[]>([
        { id: "1", svgContent: "", title: "", visibility: "PUBLIC" },
    ]);

    const pasteBulk = usePasteBulk();

    const addItem = () => {
        setItems((prev) => [
            ...prev,
            {
                id: crypto.randomUUID(),
                svgContent: "",
                title: "",
                visibility: "PUBLIC",
            },
        ]);
    };

    const removeItem = (id: string) => {
        setItems((prev) => prev.filter((item) => item.id !== id));
    };

    const updateItem = (id: string, updates: Partial<BulkItem>) => {
        setItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...updates } : item)));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        // Check each item here first, because the API rejects the whole list
        // when one item is malformed.
        const checked = items.map((item) => ({ ...item, error: findProblem(item.svgContent) }));
        const sent = checked.filter((item) => !item.error);
        const kept = checked.filter((item) => item.error);

        if (sent.length === 0) {
            setItems(checked);
            toast.error("No item could be saved. See the reasons below.");
            return;
        }

        pasteBulk.mutate(
            {
                items: sent.map((item) => ({
                    svgContent: item.svgContent.trim(),
                    title: item.title.trim() || undefined,
                    visibility: item.visibility,
                })),
            },
            {
                onSuccess: (res) => {
                    if (!res.success) {
                        setItems(checked);
                        toast.error(res.message);
                        return;
                    }

                    const reasons = new Map(res.data.errors.map((e) => [e.index, e.error]));
                    const rejected = sent.flatMap((item, index) => {
                        const error = reasons.get(index);
                        return error ? [{ ...item, error }] : [];
                    });
                    // Keep the original order of whatever still needs attention.
                    const failed = new Map([...kept, ...rejected].map((item) => [item.id, item]));
                    const remaining = items.flatMap((item) => failed.get(item.id) ?? []);

                    const saved = `Saved ${res.data.successful} of ${items.length} icons.`;
                    if (remaining.length === 0) {
                        toast.success(saved);
                        onClose();
                    } else {
                        setItems(remaining);
                        toast.error(`${saved} The rest are still in the form with the reason.`);
                    }
                },
                onError: () => toast.error("Bulk paste failed. Try again."),
            },
        );
    };

    return (
        <SectionCard
            title="Bulk Paste SVGs"
            description={`Paste up to ${SVG_BULK_MAX_ITEMS} SVGs, 2 MB each. Items that fail stay here with the reason.`}
            action={
                <Button variant="outline" size="sm" onClick={onClose}>
                    <X className="size-4" />
                    Close
                </Button>
            }
        >
            <form onSubmit={handleSubmit} className="space-y-6">
                {items.map((item, index) => (
                    <div key={item.id} className="rounded-xl border border-border/70 p-4 space-y-4">
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-medium">SVG #{index + 1}</span>
                            {items.length > 1 && (
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => removeItem(item.id)}
                                >
                                    <X className="size-4" />
                                    Remove
                                </Button>
                            )}
                        </div>

                        {item.error ? (
                            <p role="alert" className="text-sm text-destructive">
                                {item.error}
                            </p>
                        ) : null}

                        <div className="grid gap-4 md:grid-cols-2">
                            <label className="md:col-span-2">
                                <span className="mb-1 block text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                                    SVG markup
                                </span>
                                <textarea
                                    value={item.svgContent}
                                    onChange={(e) =>
                                        updateItem(item.id, { svgContent: e.target.value })
                                    }
                                    placeholder='<svg xmlns="http://www.w3.org/2000/svg" ...>...</svg>'
                                    rows={6}
                                    className="w-full rounded-xl border border-border/70 bg-background p-3 font-mono text-xs outline-none focus:border-primary"
                                />
                            </label>

                            <label>
                                <span className="mb-1 block text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                                    Title
                                </span>
                                <input
                                    value={item.title}
                                    onChange={(e) => updateItem(item.id, { title: e.target.value })}
                                    placeholder="Optional"
                                    className="h-10 w-full rounded-xl border border-border/70 bg-background px-3 text-sm outline-none focus:border-primary"
                                />
                            </label>

                            <label>
                                <span className="mb-1 block text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                                    Visibility
                                </span>
                                <select
                                    value={item.visibility}
                                    onChange={(e) =>
                                        updateItem(item.id, { visibility: e.target.value as Visibility })
                                    }
                                    className="h-10 w-full rounded-xl border border-border/70 bg-background px-3 text-sm outline-none focus:border-primary"
                                >
                                    {VISIBILITY_OPTIONS.map((v) => (
                                        <option key={v.value} value={v.value}>
                                            {v.label}
                                        </option>
                                    ))}
                                </select>
                            </label>
                        </div>
                    </div>
                ))}

                <p className="text-xs text-muted-foreground">{VISIBILITY_HINT}</p>

                <div className="flex flex-wrap items-center gap-3">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={addItem}
                        disabled={items.length >= SVG_BULK_MAX_ITEMS}
                    >
                        + Add Another SVG
                    </Button>
                    {items.length >= SVG_BULK_MAX_ITEMS ? (
                        <p className="text-sm text-muted-foreground">
                            {SVG_BULK_MAX_ITEMS} is the most you can paste at once.
                        </p>
                    ) : null}
                </div>

                <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button type="submit" disabled={pasteBulk.isPending}>
                        {pasteBulk.isPending ? "Uploading..." : `Upload ${items.length} SVG${items.length > 1 ? "s" : ""}`}
                    </Button>
                </div>
            </form>
        </SectionCard>
    );
}
