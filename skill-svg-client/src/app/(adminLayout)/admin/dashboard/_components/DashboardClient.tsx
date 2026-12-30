"use client";

import { ArrowRight, Copy, Eye, Inbox, Shapes, Users } from "lucide-react";
import Link from "next/link";

import { PageHero, SectionCard, StatGrid } from "@/components/admin/admin-shell";
import { LoadError, LoadingBlocks } from "@/components/admin/load-states";
import { Button } from "@/components/ui/button";
import { useAdminOverview } from "@/hooks/useAdminStats";

const format = (value: number) => value.toLocaleString("en-US");
const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

const VISIBILITY = { PUBLIC: "Public", UNLISTED: "Unlisted", PRIVATE: "Private" };

const allLink = (href: string, label: string) => (
    <Button variant="outline" size="sm" asChild>
        <Link href={href}>
            {label}
            <ArrowRight className="size-4" />
        </Link>
    </Button>
);

export default function DashboardClient() {
    const { data: response, isPending, isError, refetch } = useAdminOverview();
    const data = response?.data;

    return (
        <>
            <PageHero
                eyebrow="Admin dashboard"
                title="Library overview"
                description="The state of the icon library, how it is used, and what is waiting for you."
                actions={
                    <>
                        <Button variant="outline" asChild>
                            <Link href="/admin/analytics">View analytics</Link>
                        </Button>
                        <Button asChild>
                            <Link href="/admin/svg">Manage SVGs</Link>
                        </Button>
                    </>
                }
            />

            {isPending ? (
                <LoadingBlocks label="Loading overview" />
            ) : isError || !data ? (
                <LoadError message="The overview could not be loaded." onRetry={() => refetch()} />
            ) : (
                <>
                    <StatGrid
                        items={[
                            { label: "Icons", value: format(data.icons.total), hint: `${format(data.icons.addedLast30Days)} added in the last 30 days`, icon: Shapes, tone: "info" },
                            { label: "Views", value: format(data.viewsLast30Days), hint: "Last 30 days", icon: Eye },
                            { label: "Link copies", value: format(data.copiesLast30Days), hint: "Last 30 days", icon: Copy, tone: "positive" },
                            { label: "Pending requests", value: format(data.pendingRequests), hint: "Waiting for an icon", icon: Inbox, tone: "warning" },
                        ]}
                    />

                    <div className="grid gap-6 xl:grid-cols-2">
                        <SectionCard title="Newest icons" action={allLink("/admin/svg", "All icons")}>
                            {data.recentIcons.length === 0 ? (
                                <p className="text-sm text-muted-foreground">The library has no icons yet.</p>
                            ) : (
                                <ul className="divide-y divide-border/70 text-sm">
                                    {data.recentIcons.map((icon) => (
                                        <li key={icon.id} className="flex items-center gap-3 py-2.5">
                                            {/* The CDN copy, because loading /svg/<slug> is for real use. */}
                                            {/* eslint-disable-next-line @next/next/no-img-element */}
                                            <img src={icon.cdnUrl} alt="" className="size-8 object-contain" />
                                            <span className="min-w-0 flex-1 truncate font-medium">
                                                {icon.title || icon.slug}
                                            </span>
                                            <span className="text-muted-foreground">{VISIBILITY[icon.visibility]}</span>
                                            <span className="text-muted-foreground">{formatDate(icon.createdAt)}</span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </SectionCard>

                        <SectionCard title="Newest pending requests" action={allLink("/admin/requests", "All requests")}>
                            {data.recentRequests.length === 0 ? (
                                <p className="text-sm text-muted-foreground">There are no pending requests.</p>
                            ) : (
                                <ul className="divide-y divide-border/70 text-sm">
                                    {data.recentRequests.map((request) => (
                                        <li key={request.id} className="flex justify-between gap-3 py-2.5">
                                            <span className="min-w-0 truncate font-medium">{request.name}</span>
                                            <span className="text-muted-foreground">{formatDate(request.createdAt)}</span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </SectionCard>

                        <SectionCard title="Library by visibility">
                            <dl className="divide-y divide-border/70 text-sm">
                                {[
                                    ["Public", data.icons.public],
                                    ["Unlisted", data.icons.unlisted],
                                    ["Private", data.icons.private],
                                ].map(([label, value]) => (
                                    <div key={label} className="flex justify-between py-2.5">
                                        <dt>{label}</dt>
                                        <dd className="font-medium tabular-nums">{format(Number(value))}</dd>
                                    </div>
                                ))}
                            </dl>
                        </SectionCard>

                        <SectionCard title="Accounts" action={allLink("/admin/users", "All users")}>
                            <p className="flex items-center gap-3">
                                <Users className="size-5 text-muted-foreground" />
                                <span className="font-heading text-3xl font-semibold">{format(data.users)}</span>
                                <span className="text-sm text-muted-foreground">
                                    {data.users === 1 ? "user" : "users"} in total
                                </span>
                            </p>
                        </SectionCard>
                    </div>
                </>
            )}
        </>
    );
}
