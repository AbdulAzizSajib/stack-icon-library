import { Button } from "@/components/ui/button";

export function LoadingBlocks({ label }: { label: string }) {
    return (
        <div role="status" aria-label={label} className="grid gap-4 md:grid-cols-2">
            {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-32 animate-pulse rounded-xl border border-border/70 bg-muted/30" />
            ))}
        </div>
    );
}

export function LoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
    return (
        <div role="alert" className="space-y-3 rounded-xl border border-dashed border-border p-8 text-center text-sm">
            <p>{message}</p>
            <Button variant="outline" onClick={onRetry}>
                Try again
            </Button>
        </div>
    );
}
