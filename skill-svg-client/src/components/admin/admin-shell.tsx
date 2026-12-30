import type { LucideIcon } from "lucide-react";
import { CalendarDays } from "lucide-react";
import type { ReactNode } from "react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export { AdminShell } from "./admin-sidebar";

export function PageHero({
    eyebrow,
    title,
    description,
    actions,
}: {
    eyebrow: string;
    title: string;
    description: string;
    actions?: ReactNode;
}) {
    return (
        <section className="overflow-hidden rounded-[2rem] border border-border/70 bg-background/85 p-6 shadow-[0_18px_50px_rgba(15,23,42,0.06)] backdrop-blur">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                <div className="max-w-3xl space-y-3">
                    <p className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-muted/60 px-3 py-1 text-xs font-semibold uppercase tracking-[0.25em] text-muted-foreground">
                        <CalendarDays className="size-3.5" />
                        {eyebrow}
                    </p>
                    <div className="space-y-2">
                        <h1 className="font-heading text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
                        <p className="max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">{description}</p>
                    </div>
                </div>
                {actions ? <div className="flex flex-wrap gap-3">{actions}</div> : null}
            </div>
        </section>
    );
}

export function StatGrid({
    items,
}: {
    items: Array<{
        label: string;
        value: string;
        hint: string;
        icon: LucideIcon;
        tone?: "default" | "positive" | "warning" | "info";
    }>;
}) {
    return (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {items.map((item) => {
                const Icon = item.icon;
                const toneClass =
                    item.tone === "positive"
                        ? "from-emerald-500/15 to-emerald-500/5 text-emerald-600"
                        : item.tone === "warning"
                            ? "from-amber-500/15 to-amber-500/5 text-amber-600"
                            : item.tone === "info"
                                ? "from-sky-500/15 to-sky-500/5 text-sky-600"
                                : "from-foreground/10 to-foreground/5 text-foreground";

                return (
                    <Card key={item.label} className="border-border/70 bg-background/90 shadow-[0_16px_45px_rgba(15,23,42,0.05)]">
                        <CardContent className="flex items-start justify-between gap-4 p-5">
                            <div className="space-y-2">
                                <p className="text-sm text-muted-foreground">{item.label}</p>
                                <p className="font-heading text-3xl font-semibold tracking-tight">{item.value}</p>
                                <p className="text-sm text-muted-foreground">{item.hint}</p>
                            </div>
                            <div className={cn("flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br", toneClass)}>
                                <Icon className="size-5" />
                            </div>
                        </CardContent>
                    </Card>
                );
            })}
        </div>
    );
}

export function SectionCard({
    title,
    description,
    action,
    children,
}: {
    title: string;
    description?: string;
    action?: ReactNode;
    children: ReactNode;
}) {
    return (
        <Card className="border-border/70 bg-background/90 shadow-[0_16px_45px_rgba(15,23,42,0.05)]">
            <CardHeader className="border-b border-border/60 pb-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-1">
                        <CardTitle className="text-xl">{title}</CardTitle>
                        {description ? <CardDescription>{description}</CardDescription> : null}
                    </div>
                    {action ? <div>{action}</div> : null}
                </div>
            </CardHeader>
            <CardContent className="p-5">{children}</CardContent>
        </Card>
    );
}
