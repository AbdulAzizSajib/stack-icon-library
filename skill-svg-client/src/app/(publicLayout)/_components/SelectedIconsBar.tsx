// src/app/(publicLayout)/_components/SelectedIconsBar.tsx
'use client';

import Image from 'next/image';
import { X, Copy, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';

import { Button } from '@/components/ui/button';
import { useSelectedIcons } from '@/context/SelectedIconsContext';

const BASE_API_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

// Sent from the browser, not a server action, so the API sees the visitor's
// country. The result is ignored: tracking must never get in the way of a copy.
function trackCopy(slugs: string[]) {
  void fetch(`${BASE_API_URL}/svg/${slugs.join(',')}/track`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ type: 'link' }),
    keepalive: true,
  }).catch(() => {});
}

export function SelectedIconsBar() {
  const { selected, toggle, clear } = useSelectedIcons();

  if (selected.length === 0) return null;

  const combinedUrl = `${BASE_API_URL}/svg/${selected.map((s) => s.slug).join(',')}?w=64&h=64`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(combinedUrl);
      toast.success(
        `Copied ${selected.length} stack ${selected.length === 1 ? 'symbol' : 'symbols'} to clipboard.`,
        {
          icon: '👏',
          style: {
            borderRadius: '10px',
            background: '#333',
            color: '#fff',
          },
        }
      );
      trackCopy(selected.map((s) => s.slug));
    } catch {
      toast.error('Could not copy the URL. Allow clipboard access and try again.');
    }
  };

  return (
    <div
      role="region"
      aria-label="Selected symbols"
      className="fixed inset-x-4 bottom-4 z-50 mx-auto flex w-fit max-w-[calc(100%-2rem)] flex-col gap-2 rounded-xl border border-border bg-background p-2 shadow-lg duration-300 ease-out animate-in fade-in slide-in-from-bottom-4 motion-reduce:animate-none sm:max-w-3xl sm:flex-row sm:items-center sm:gap-3"
    >
      {/* Selected icons preview */}
      <ul className="flex min-w-0 gap-1 overflow-x-auto">
        {selected.map((svg) => {
          const name = svg.title ?? svg.slug;
          return (
            <li key={svg.slug} className="shrink-0">
              <button
                type="button"
                onClick={() => toggle(svg)}
                aria-label={`Remove ${name}`}
                title={`Remove ${name}`}
                className="group relative flex size-11 cursor-pointer items-center justify-center rounded-lg transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
              >
                <Image
                  src={svg.rawUrl ?? `${BASE_API_URL}/svg/${svg.slug}`}
                  alt=""
                  width={32}
                  height={32}
                  className="size-8 rounded object-contain"
                  unoptimized
                />
                <span className="absolute top-0 right-0 flex size-4 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors group-hover:border-destructive group-hover:bg-destructive group-hover:text-white">
                  <X size={10} aria-hidden="true" />
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="flex shrink-0 items-center gap-2">
        <Button
          onClick={handleCopy}
          className="h-10 flex-1 cursor-pointer px-4 hover:bg-primary/85"
        >
          <Copy aria-hidden="true" />
          Copy URL
        </Button>
        <Button variant="outline" onClick={clear} className="h-10 cursor-pointer px-3">
          <Trash2 aria-hidden="true" />
          Clear
        </Button>
      </div>
    </div>
  );
}
