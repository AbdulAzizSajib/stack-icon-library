"use client";

import { Copy, Eye } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";

import { PageHero, SectionCard, StatGrid } from "@/components/admin/admin-shell";
import { LoadError, LoadingBlocks } from "@/components/admin/load-states";
import { Button } from "@/components/ui/button";
import { useUsageSummary } from "@/hooks/useAdminStats";
import type { IIconCount, INamedCounts } from "@/types/usage-event.types";

import { DailyChart } from "./DailyChart";
import { parseDays, RANGES, TRACKING_CHANGED_ON } from "./ranges";

const format = (value: number) => value.toLocaleString("en-US");

const describeChange = (current: number, previous: number, days: number) => {
    if (previous === 0) return "No earlier data to compare with";
    const percent = Math.round(((current - previous) / previous) * 100);
    if (percent === 0) return `Same as the previous ${days} days`;
    return `${percent > 0 ? "Up" : "Down"} ${format(Math.abs(percent))}% from the previous ${days} days`;
};

const regionNames = new Intl.DisplayNames(["en"], { type: "region" });
const countryName = (code: string) => {
    try {
        return regionNames.of(code) ?? code;
    } catch {
        return code;
    }
};

export default function AnalyticsClient() {
    const router = useRouter();
    const days = parseDays(useSearchParams().get("days"));
    const { data: response, isPending, isError, isPlaceholderData, refetch } = useUsageSummary(days);
    const data = response?.data;

    return (
        <>
            <PageHero
                eyebrow="Analytics"
                title="How icons are used"
                description="Views count icon requests that reach the server from outside this site. They are not people: browsers and GitHub keep copies, so one view can stand for many visitors."
                actions={
                    <div role="group" aria-label="Date range" className="flex gap-2">
                        {RANGES.map((range) => (
                            <Button
                                key={range}
                                variant={range === days ? "default" : "outline"}
                                aria-pressed={range === days}
                                onClick={() => router.push(`/admin/analytics?days=${range}`)}
                            >
                                {range} days
                            </Button>
                        ))}
                    </div>
                }
            />

            {isPending ? (
                <LoadingBlocks label="Loading analytics" />
            ) : isError || !data ? (
                <LoadError message="Analytics could not be loaded." onRetry={() => refetch()} />
            ) : (
                <div
                    className={`flex flex-col gap-6 transition-opacity ${isPlaceholderData ? "opacity-60" : ""}`}
                    aria-busy={isPlaceholderData}
                >
                    <StatGrid
                        items={[
                            {
                                label: "Views",
                                value: format(data.views),
                                hint: describeChange(data.views, data.previous.views, days),
                                icon: Eye,
                                tone: "info",
                            },
                            {
                                label: "Link copies",
                                value: format(data.copies),
                                hint: describeChange(data.copies, data.previous.copies, days),
                                icon: Copy,
                                tone: "positive",
                            },
                        ]}
                    />

                    {data.totalEvents === 0 ? (
                        <p className="rounded-xl border border-dashed border-border p-8 text-center text-sm">
                            No usage was recorded in the last {days} days.
                        </p>
                    ) : (
                        <>
                            <SectionCard title="Daily activity" description="Days are in UTC. The first and last day are partial.">
                                <div className="space-y-6">
                                    {data.daily[0] && data.daily[0].day <= TRACKING_CHANGED_ON ? (
                                        <p className="rounded-lg bg-muted/60 p-3 text-sm">
                                            Until {TRACKING_CHANGED_ON}, views also included browsing on this
                                            site, and copies were not recorded. A drop in views around that day
                                            is expected.
                                        </p>
                                    ) : null}
                                    <DailyChart title="Views" unit="views" data={data.daily.map((d) => ({ day: d.day, value: d.views }))} />
                                    <DailyChart title="Link copies" unit="copies" data={data.daily.map((d) => ({ day: d.day, value: d.copies }))} />
                                    <details className="text-sm">
                                        <summary className="cursor-pointer font-medium">Show as a table</summary>
                                        <div className="mt-3 max-h-72 overflow-auto rounded-lg border border-border/70">
                                            <table className="w-full text-left tabular-nums">
                                                <thead className="sticky top-0 bg-muted">
                                                    <tr>
                                                        <th className="px-3 py-2 font-medium">Day</th>
                                                        <th className="px-3 py-2 font-medium">Views</th>
                                                        <th className="px-3 py-2 font-medium">Copies</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {data.daily.map((d) => (
                                                        <tr key={d.day} className="border-t border-border/70">
                                                            <td className="px-3 py-1.5">{d.day}</td>
                                                            <td className="px-3 py-1.5">{format(d.views)}</td>
                                                            <td className="px-3 py-1.5">{format(d.copies)}</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </details>
                                </div>
                            </SectionCard>

                            <div className="grid gap-6 xl:grid-cols-2">
                                <IconList title="Most viewed icons" items={data.topViewed} empty="No views in this range." />
                                <IconList title="Most copied icons" items={data.topCopied} empty="No copies in this range." />
                                <NamedList title="Countries" counts={data.countries} label={countryName} />
                                <NamedList title="Referring sites" counts={data.referrers} label={(name) => name} />
                            </div>
                        </>
                    )}
                </div>
            )}
        </>
    );
}

function IconList({ title, items, empty }: { title: string; items: IIconCount[]; empty: string }) {
    return (
        <SectionCard title={title}>
            {items.length === 0 ? (
                <p className="text-sm text-muted-foreground">{empty}</p>
            ) : (
                <ol className="divide-y divide-border/70 text-sm">
                    {items.map(({ svgFile, count }, index) => (
                        <li key={svgFile?.id ?? index} className="flex items-center gap-3 py-2">
                            {svgFile ? (
                                /* The CDN copy keeps this page out of the figures it shows. */
                                /* eslint-disable-next-line @next/next/no-img-element */
                                <img src={svgFile.cdnUrl} alt="" className="size-6 object-contain" />
                            ) : null}
                            <span className="min-w-0 flex-1 truncate">
                                {svgFile ? svgFile.title || svgFile.slug : "Deleted icon"}
                            </span>
                            <span className="font-medium tabular-nums">{format(count)}</span>
                        </li>
                    ))}
                </ol>
            )}
        </SectionCard>
    );
}

function NamedList({
    title,
    counts,
    label,
}: {
    title: string;
    counts: INamedCounts;
    label: (name: string) => string;
}) {
    return (
        <SectionCard title={title}>
            <ul className="divide-y divide-border/70 text-sm">
                {counts.items.map((item) => (
                    <li key={item.name} className="flex justify-between gap-3 py-2">
                        <span className="min-w-0 truncate">{label(item.name)}</span>
                        <span className="font-medium tabular-nums">{format(item.count)}</span>
                    </li>
                ))}
                <li className="flex justify-between gap-3 py-2 text-muted-foreground">
                    <span>Unknown</span>
                    <span className="tabular-nums">{format(counts.unknown)}</span>
                </li>
            </ul>
        </SectionCard>
    );
}
