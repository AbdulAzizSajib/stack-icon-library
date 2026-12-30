'use client';

import { Search, X } from 'lucide-react';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';

const subscribe = () => () => {};
const isApplePlatform = () => /Mac|iPhone|iPad/.test(navigator.userAgent);

const KBD_CLASS =
  'rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground';

export function SvgSearchBar({
  defaultValue,
  onSubmit,
}: {
  defaultValue: string;
  onSubmit: (search: string) => void;
}) {
  const [value, setValue] = useState(defaultValue);
  const inputRef = useRef<HTMLInputElement>(null);
  const apple = useSyncExternalStore(subscribe, isApplePlatform, () => false);

  useEffect(() => {
    setValue(defaultValue);
  }, [defaultValue]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
        inputRef.current?.select();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Emptying the field also resets the results
  const handleChange = (next: string) => {
    setValue(next);
    if (next === '' && defaultValue !== '') onSubmit('');
  };

  return (
    <form
      role="search"
      className="w-full sm:w-96"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(value.trim());
      }}
    >
      <div className="flex items-center rounded-xl border border-border bg-background py-1.5 pr-1.5 pl-3.5 transition focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/20">
        <Search className="mr-2.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />

        <input
          ref={inputRef}
          type="search"
          value={value}
          onChange={(e) => handleChange(e.target.value)}
          aria-label="Search symbols"
          aria-keyshortcuts="Meta+K Control+K"
          placeholder="Search… react, go, tailwind"
          className="h-9 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground sm:text-sm [&::-webkit-search-cancel-button]:hidden"
        />

        {value ? (
          <button
            type="button"
            onClick={() => {
              handleChange('');
              inputRef.current?.focus();
            }}
            aria-label="Clear search"
            className="mr-1 flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition hover:bg-muted hover:text-foreground"
          >
            <X size={14} aria-hidden="true" />
          </button>
        ) : (
          <div className="mr-2 hidden items-center gap-1 sm:flex" aria-hidden="true">
            <kbd className={KBD_CLASS}>{apple ? '⌘' : 'Ctrl'}</kbd>
            <kbd className={KBD_CLASS}>K</kbd>
          </div>
        )}

        <button
          type="submit"
          className="h-9 shrink-0 cursor-pointer rounded-lg bg-primary px-4 text-[13px] font-medium text-primary-foreground transition hover:opacity-85 active:scale-95"
        >
          Search
        </button>
      </div>
    </form>
  );
}
