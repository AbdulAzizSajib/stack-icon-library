'use client';

import Image from 'next/image';
import { useState } from 'react';

import { useSelectedIcons } from '@/context/SelectedIconsContext';
import { cn } from '@/lib/utils';
import type { ISvg } from '@/types/svg.types';

const BASE_API_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

export function SvgCard({ svg }: { svg: ISvg }) {
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>('loading');
  const { toggle, isSelected } = useSelectedIcons();

  const name = svg.title ?? svg.slug;
  const previewUrl = svg.rawUrl ?? `${BASE_API_URL}/svg/${svg.slug}`;
  const selected = isSelected(svg.slug);

  return (
    <button
      type="button"
      onClick={() => toggle(svg)}
      aria-pressed={selected}
      aria-label={name}
      title={name}
      className={cn(
        'cursor-pointer rounded-xl p-1 outline-none transition duration-200 ease-out hover:scale-105 active:scale-95 motion-reduce:transform-none',
        'focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        selected && 'bg-primary/10 ring-2 ring-primary'
      )}
    >
      <span className="flex size-14 items-center justify-center overflow-hidden rounded-lg bg-muted/30">
        {status === 'error' ? (
          <span className="line-clamp-2 px-1 text-center text-[11px] leading-tight break-words text-muted-foreground">
            {name}
          </span>
        ) : (
          <Image
            src={previewUrl}
            alt={`${name} SVG icon`}
            width={56}
            height={56}
            onLoad={() => setStatus('loaded')}
            onError={() => setStatus('error')}
            className={cn(
              'size-14 object-contain transition-opacity duration-300 ease-out',
              status === 'loaded' ? 'opacity-100' : 'opacity-0'
            )}
            unoptimized
          />
        )}
      </span>
    </button>
  );
}
