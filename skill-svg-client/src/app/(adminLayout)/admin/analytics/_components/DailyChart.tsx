"use client";

import { useState } from "react";

const formatDay = (day: string) =>
    new Date(`${day}T00:00:00Z`).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        timeZone: "UTC",
    });

/** One column per day. Views and copies get a chart each, as their scales differ. */
export function DailyChart({
    title,
    unit,
    data,
}: {
    title: string;
    unit: string;
    data: Array<{ day: string; value: number }>;
}) {
    const [active, setActive] = useState<number | null>(null);
    const max = Math.max(...data.map((d) => d.value));
    const total = data.reduce((sum, d) => sum + d.value, 0);
    const peak = data.find((d) => d.value === max);
    const hovered = active === null ? undefined : data[active];
    // Up to five evenly spaced dates, always including both ends.
    const ticks = [...new Set([0, 0.25, 0.5, 0.75, 1].map((p) => Math.round(p * (data.length - 1))))];

    return (
        <figure>
            <figcaption className="mb-2 flex flex-wrap items-baseline justify-between gap-x-4 text-sm">
                <span className="font-medium">{title}</span>
                <span className="text-muted-foreground tabular-nums">
                    {hovered
                        ? `${formatDay(hovered.day)}: ${hovered.value.toLocaleString("en-US")} ${unit}`
                        : max > 0 && peak
                          ? `Highest: ${max.toLocaleString("en-US")} on ${formatDay(peak.day)}`
                          : `No ${unit} recorded`}
                </span>
            </figcaption>

            <div
                role="img"
                aria-label={`${title} per day: ${total.toLocaleString("en-US")} in total. The table below lists every day.`}
                className="flex h-36 items-end border-b border-border"
                onPointerLeave={() => setActive(null)}
            >
                {data.map((d, index) => (
                    <div
                        key={d.day}
                        // The whole column height is the target, not only the bar.
                        className="flex h-full min-w-0 flex-1 items-end justify-center px-px"
                        onPointerEnter={() => setActive(index)}
                        onPointerDown={() => setActive(index)}
                    >
                        <div
                            className={`w-full max-w-6 rounded-t-sm bg-primary transition-opacity ${
                                active !== null && active !== index ? "opacity-40" : ""
                            }`}
                            style={{
                                height: max > 0 ? `${(d.value / max) * 100}%` : 0,
                                minHeight: d.value > 0 ? 2 : 0,
                            }}
                        />
                    </div>
                ))}
            </div>

            <div aria-hidden="true" className="mt-1 flex justify-between text-xs text-muted-foreground">
                {ticks.map((index) => (
                    <span key={index}>{formatDay(data[index].day)}</span>
                ))}
            </div>
        </figure>
    );
}
