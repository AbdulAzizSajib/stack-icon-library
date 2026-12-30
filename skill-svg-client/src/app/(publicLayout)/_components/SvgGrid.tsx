import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { ISvg } from '@/types/svg.types';

import { SvgCard } from './SvgCard';

export const SVG_GRID_CLASS =
  '-mx-1 grid grid-cols-[repeat(auto-fill,4rem)] justify-between gap-x-1 gap-y-3 sm:gap-x-4 sm:gap-y-4';

export function SvgGridSkeleton({ count = 70 }: { count?: number }) {
  return (
    <div className={SVG_GRID_CLASS} aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="p-1">
          <div className="size-14 animate-pulse rounded-lg bg-muted/60 motion-reduce:animate-none" />
        </div>
      ))}
    </div>
  );
}

export function SvgGrid({
  items,
  search,
  pending,
  onClearSearch,
}: {
  items: ISvg[];
  search?: string;
  pending?: boolean;
  onClearSearch: () => void;
}) {
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed border-border p-10 text-center">
        <p className="max-w-full text-sm break-words text-muted-foreground">
          {search ? `No symbols match “${search}”.` : 'No symbols to show.'}
        </p>
        {search ? (
          <div className="flex flex-wrap justify-center gap-2">
            <Button variant="outline" className="h-10 px-4" onClick={onClearSearch}>
              Clear search
            </Button>
            <Button asChild className="h-10 px-4">
              <a href="#request">Request it</a>
            </Button>
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div
      className={cn(SVG_GRID_CLASS, 'transition-opacity duration-200', pending && 'opacity-50')}
      aria-busy={pending || undefined}
    >
      {items.map((svg) => (
        <SvgCard key={svg.id} svg={svg} />
      ))}
    </div>
  );
}
