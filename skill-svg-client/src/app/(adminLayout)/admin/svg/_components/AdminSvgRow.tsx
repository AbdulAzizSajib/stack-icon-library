"use client";

import { Copy, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { useDeleteSvg, useUpdateSvg } from "@/hooks/useSvg";
import type { Visibility } from "@/types/auth.types";
import type { ISvg } from "@/types/svg.types";

import { VISIBILITY_HINT, VISIBILITY_OPTIONS } from "./visibility";

const BASE_API_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

const formatSize = (bytes: number) =>
    bytes < 1024 ? `${bytes} B` : `${(bytes / 1024).toFixed(1)} KB`;

// A fixed locale and time zone keep the server and browser output identical.
const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
    });

export function AdminSvgRow({
    svg,
    editing,
    onEdit,
    onCloseEdit,
}: {
    svg: ISvg;
    editing: boolean;
    onEdit: () => void;
    onCloseEdit: () => void;
}) {
    const [confirmDelete, setConfirmDelete] = useState(false);
    const remove = useDeleteSvg();
    const name = svg.title || svg.slug;

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(`${BASE_API_URL}/svg/${svg.slug}`);
            toast.success(`Copied the URL of ${name}`);
        } catch {
            toast.error("Could not copy the URL. Allow clipboard access and try again.");
        }
    };

    const handleDelete = () => {
        remove.mutate(svg.slug, {
            onSuccess: (res) => {
                if (res.success) {
                    toast.success(`Deleted ${name}`);
                } else {
                    toast.error(res.message);
                }
            },
            onError: () => toast.error("The icon could not be deleted. Try again."),
        });
    };

    return (
        <li className="grid grid-cols-[3.5rem_minmax(0,1fr)] items-center gap-x-4 gap-y-3 px-4 py-3 text-sm xl:grid-cols-[3.5rem_minmax(0,1fr)_auto_auto]">
            <div className="flex size-14 items-center justify-center rounded-lg border border-border/70 bg-muted/20">
                {/* The CDN copy, because loading /svg/<slug> would count as a view. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={svg.cdnUrl} alt="" className="size-10 object-contain" loading="lazy" />
            </div>

            <div className="min-w-0">
                <p className="truncate font-medium" title={name}>
                    {name}
                </p>
                <p className="truncate text-xs text-muted-foreground" title={svg.slug}>
                    {svg.slug}
                </p>
            </div>

            {editing ? (
                <EditForm svg={svg} onClose={onCloseEdit} />
            ) : (
                <>
                    <dl className="col-span-2 grid grid-cols-2 gap-x-5 gap-y-1 text-xs sm:grid-cols-5 xl:col-span-1 xl:grid-cols-[4.5rem_4.5rem_3.5rem_3.5rem_5.5rem]">
                        {[
                            ["Visibility", VISIBILITY_OPTIONS.find((v) => v.value === svg.visibility)?.label],
                            ["Size", formatSize(svg.fileSize)],
                            ["Views", svg.viewCount.toLocaleString("en-US")],
                            ["Copies", svg.copyCount.toLocaleString("en-US")],
                            ["Added", formatDate(svg.createdAt)],
                        ].map(([label, value]) => (
                            <div key={label} className="flex justify-between gap-2 sm:block">
                                <dt className="text-muted-foreground">{label}</dt>
                                <dd className="font-medium">{value}</dd>
                            </div>
                        ))}
                    </dl>

                    {confirmDelete ? (
                        <div className="col-span-2 flex flex-wrap items-center gap-2 xl:col-span-4 xl:justify-end">
                            <p className="w-full xl:w-auto">
                                Delete {name}? READMEs and sites that already use its link will stop showing it.
                            </p>
                            <Button
                                size="sm"
                                variant="outline"
                                disabled={remove.isPending}
                                onClick={() => setConfirmDelete(false)}
                            >
                                Cancel
                            </Button>
                            <Button size="sm" variant="destructive" onClick={handleDelete} disabled={remove.isPending}>
                                {remove.isPending ? "Deleting..." : "Delete icon"}
                            </Button>
                        </div>
                    ) : (
                        <div className="col-span-2 flex flex-wrap gap-2 xl:col-span-1">
                            <Button size="sm" variant="outline" onClick={handleCopy}>
                                <Copy className="size-3.5" />
                                Copy URL
                            </Button>
                            <Button size="sm" variant="outline" onClick={onEdit}>
                                <Pencil className="size-3.5" />
                                Edit
                            </Button>
                            <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setConfirmDelete(true)}
                                className="text-destructive hover:text-destructive"
                            >
                                <Trash2 className="size-3.5" />
                                Delete
                            </Button>
                        </div>
                    )}
                </>
            )}
        </li>
    );
}

// Mounted only while editing, so it always starts from the saved values.
function EditForm({ svg, onClose }: { svg: ISvg; onClose: () => void }) {
    const [title, setTitle] = useState(svg.title ?? "");
    const [visibility, setVisibility] = useState<Visibility>(svg.visibility);
    const [svgContent, setSvgContent] = useState("");
    const update = useUpdateSvg(svg.slug);

    const newSvg = svgContent.trim();
    const isSvg = /<svg[\s>]/i.test(newSvg);

    const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) setSvgContent(await file.text());
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        // The API keeps the old title when none is sent, so do not pretend it was cleared.
        if (svg.title && !title.trim()) {
            toast.error("Enter a title.");
            return;
        }

        if (newSvg && !isSvg) {
            toast.error("The new icon is not an SVG. Paste markup that contains <svg>.");
            return;
        }

        update.mutate(
            { title: title.trim() || undefined, visibility, svgContent: newSvg || undefined },
            {
                onSuccess: (res) => {
                    if (res.success) {
                        toast.success("SVG updated");
                        onClose();
                    } else {
                        toast.error(res.message);
                    }
                },
                onError: () => toast.error("The icon could not be saved. Try again."),
            },
        );
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="col-span-2 grid gap-3 sm:grid-cols-[minmax(0,1fr)_10rem] xl:col-span-4"
        >
            <label>
                <span className="mb-1 block text-xs font-medium">Title</span>
                <input
                    value={title}
                    maxLength={120}
                    onChange={(e) => setTitle(e.target.value)}
                    className="h-9 w-full rounded-lg border border-border/70 bg-background px-2 text-sm"
                />
            </label>
            <label>
                <span className="mb-1 block text-xs font-medium">Visibility</span>
                <select
                    value={visibility}
                    onChange={(e) => setVisibility(e.target.value as Visibility)}
                    className="h-9 w-full rounded-lg border border-border/70 bg-background px-2 text-sm"
                >
                    {VISIBILITY_OPTIONS.map((v) => (
                        <option key={v.value} value={v.value}>
                            {v.label}
                        </option>
                    ))}
                </select>
            </label>
            <p className="text-xs text-muted-foreground sm:col-span-2">{VISIBILITY_HINT}</p>

            <fieldset className="grid gap-3 sm:col-span-2 sm:grid-cols-[minmax(0,1fr)_10rem]">
                <legend className="mb-1 text-xs font-medium">Replace the icon (optional)</legend>
                <div className="grid gap-2">
                    <input
                        type="file"
                        accept=".svg,image/svg+xml"
                        aria-label="Choose a new SVG file"
                        onChange={handleFile}
                        className="w-full text-xs file:mr-3 file:h-8 file:cursor-pointer file:rounded-lg file:border file:border-solid file:border-border/70 file:bg-background file:px-3 file:text-xs file:font-medium"
                    />
                    <textarea
                        value={svgContent}
                        onChange={(e) => setSvgContent(e.target.value)}
                        aria-label="New SVG markup"
                        placeholder="Or paste SVG markup here"
                        spellCheck={false}
                        className="h-24 w-full rounded-lg border border-border/70 bg-background p-2 font-mono text-xs"
                    />
                </div>
                <div className="flex h-32 items-center justify-center self-end rounded-lg border border-border/70 bg-muted/20 text-xs text-muted-foreground">
                    {isSvg ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                            src={`data:image/svg+xml;utf8,${encodeURIComponent(newSvg)}`}
                            alt="Preview of the new icon"
                            className="size-20 object-contain"
                        />
                    ) : (
                        "New icon preview"
                    )}
                </div>
                <p className="text-xs text-muted-foreground sm:col-span-2">
                    The link stays the same. Sites that already show this icon may take a day to update.
                </p>
            </fieldset>
            <div className="flex gap-2 sm:col-span-2 sm:justify-end">
                <Button type="button" size="sm" variant="outline" onClick={onClose}>
                    Cancel
                </Button>
                <Button type="submit" size="sm" disabled={update.isPending}>
                    {update.isPending ? "Saving..." : "Save"}
                </Button>
            </div>
        </form>
    );
}
