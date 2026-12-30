'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useMemo, useState, useTransition } from 'react';
import toast from 'react-hot-toast';

import { Button } from '@/components/ui/button';
import { useSelectedIcons } from '@/context/SelectedIconsContext';
import { useSvgList } from '@/hooks/useSvg';
import { cn } from '@/lib/utils';
import { createRequestSvgAction } from '@/services/request-svg/create.action';
import type { ISvgListQuery } from '@/types/svg.types';

import { SvgGrid, SvgGridSkeleton } from './SvgGrid';
import { SvgPagination } from './SvgPagination';
import { SvgSearchBar } from './SvgSearchBar';
import { SelectedIconsBar } from './SelectedIconsBar';
import HowToUse from './howtouse';

const SEARCH_EXAMPLES = ['React', 'TypeScript', 'Docker', 'Python'];

const HEADER_LINK_CLASS =
  'inline-flex h-10 items-center rounded-lg px-3 text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring';

export default function SvgBrowseClient() {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [requestedName, setRequestedName] = useState('');
  const [submittingRequest, setSubmittingRequest] = useState(false);
  const [navigating, startNavigation] = useTransition();
  const { selected } = useSelectedIcons();

  const query = useMemo<ISvgListQuery>(() => {
    const page = Number(searchParams.get('page') ?? 1);
    const limit = Number(searchParams.get('limit') ?? 500);
    return {
      page,
      limit,
      sortBy: (searchParams.get('sortBy') as ISvgListQuery['sortBy']) ?? 'title',
      sortOrder: (searchParams.get('sortOrder') as ISvgListQuery['sortOrder']) ?? 'asc',
      search: searchParams.get('search') || undefined,
      categoryId: searchParams.get('categoryId') || undefined,
      tag: searchParams.get('tag') || undefined,
      visibility: (searchParams.get('visibility') as ISvgListQuery['visibility']) ?? 'PUBLIC',
    };
  }, [searchParams]);

  const { data, isError, isPending, isFetching, refetch } = useSvgList(query);

  // The header shows the library size, not the number of search results.
  // Without filters this is the same query, so nothing extra is fetched.
  const filtered = Boolean(query.search || query.categoryId || query.tag);
  const { data: library } = useSvgList(
    filtered ? { page: 1, limit: 1, visibility: 'PUBLIC' } : query
  );
  const libraryTotal = library?.success ? library.meta?.total : undefined;

  const items = useMemo(() => {
    const list = data?.success ? data.data : [];
    if (query.sortBy !== 'title') return list;

    return [...list].sort((a, b) => {
      const left = (a.title ?? a.slug ?? '').toLowerCase();
      const right = (b.title ?? b.slug ?? '').toLowerCase();
      const compare = left.localeCompare(right);
      return query.sortOrder === 'desc' ? -compare : compare;
    });
  }, [data, query.sortBy, query.sortOrder]);
  const meta = data?.success ? data.meta : undefined;

  const updateUrl = useCallback(
    (next: Partial<ISvgListQuery>) => {
      const params = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(next)) {
        if (value === undefined || value === null || value === '') {
          params.delete(key);
        } else {
          params.set(key, String(value));
        }
      }
      startNavigation(() => router.push(`${pathname}?${params.toString()}`));
    },
    [pathname, router, searchParams]
  );

  const onSearch = (search: string) => updateUrl({ search, page: 1 });

  const pageHref = (page: number) => {
    const params = new URLSearchParams(searchParams.toString());
    if (page > 1) params.set('page', String(page));
    else params.delete('page');
    const queryString = params.toString();
    return queryString ? `${pathname}?${queryString}` : pathname;
  };
  const onPageChange = (page: number) => startNavigation(() => router.push(pageHref(page)));

  const onRequestSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const name = requestedName.trim();
    if (!name) {
      toast.error('Please enter a stack symbol name');
      return;
    }

    setSubmittingRequest(true);
    const res = await createRequestSvgAction({ name }).catch(() => ({
      success: false as const,
      message: 'Could not send your request. Check your connection and try again.',
    }));
    setSubmittingRequest(false);

    if (res.success) {
      toast.success(res.message || 'Request submitted');
      setRequestedName('');
      return;
    }

    toast.error(res.message || 'Failed to submit request');
  };

  if (isError) {
    return (
      <div
        role="alert"
        className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-4 px-4 text-center"
      >
        <p className="text-base text-foreground">
          The symbols could not be loaded. Check your connection and try again.
        </p>
        <Button className="h-10 px-4" disabled={isFetching} onClick={() => refetch()}>
          {isFetching ? 'Trying again...' : 'Try again'}
        </Button>
      </div>
    );
  }

  return (
    <section
      className={`mx-auto max-w-6xl space-y-6 px-4 pt-6 sm:px-6 ${selected.length > 0 ? 'pb-40 sm:pb-24' : ''}`}
    >
      <header>
        <div className="flex items-center justify-between gap-4">
          <Link
            href="/"
            className="-m-1 flex items-center gap-2.5 rounded-lg p-1 font-heading text-base font-semibold tracking-tight outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Image src="/icon.svg" alt="" width={32} height={32} unoptimized priority />
            Stack Symbols
          </Link>
          <nav aria-label="Page sections" className="-mr-3 flex items-center text-sm">
            <a href="#how-to-use" className={HEADER_LINK_CLASS}>
              How to use
            </a>
            <a href="#request" className={cn(HEADER_LINK_CLASS, 'hidden sm:inline-flex')}>
              Request an icon
            </a>
          </nav>
        </div>

        <div className="flex flex-col items-center pt-10 pb-4 text-center sm:pt-14 sm:pb-6">
          <h1 className="max-w-3xl font-heading text-4xl leading-[1.08] font-bold tracking-[-0.03em] text-balance sm:text-5xl md:text-6xl">
            Find your perfect tech stack symbols
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-pretty text-muted-foreground">
            Browse, copy, and embed high-quality tech stack symbols from our public library — built
            for developers and designers.
          </p>

          <div className="mt-8 w-full max-w-xl">
            <SvgSearchBar defaultValue={query.search ?? ''} onSubmit={onSearch} />
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-center gap-x-1 text-sm">
            <span className="mr-1 text-muted-foreground">Try</span>
            {SEARCH_EXAMPLES.map((example) => (
              <button
                key={example}
                type="button"
                onClick={() => onSearch(example)}
                className="h-9 cursor-pointer rounded-lg px-2.5 font-medium transition-colors outline-none hover:bg-foreground/5 focus-visible:ring-2 focus-visible:ring-ring"
              >
                {example}
              </button>
            ))}
          </div>

          <p className="mt-5 text-sm text-pretty text-muted-foreground">
            <span className="font-medium text-foreground tabular-nums">
              {libraryTotal === undefined ? 'SVG icons' : `${libraryTotal}+ SVG icons`}
            </span>
            , free forever. No attribution required.
          </p>
        </div>
      </header>
      <p role="status" className="sr-only">
        {query.search && meta ? `${meta.total} results for ${query.search}` : ''}
      </p>
      {isPending ? (
        <SvgGridSkeleton />
      ) : (
        <SvgGrid
          items={items}
          search={query.search}
          pending={navigating}
          onClearSearch={() => onSearch('')}
        />
      )}
      <SelectedIconsBar />
      {meta ? (
        <SvgPagination
          page={meta.page}
          totalPages={meta.totalPages}
          getHref={pageHref}
          onChange={onPageChange}
        />
      ) : null}

      {/* how to use */}
      <HowToUse />

      {/* Request a symbol */}
      <div
        id="request"
        className="mx-auto mt-12 max-w-xl scroll-mt-6 rounded-xl border border-border bg-[#eaded5] p-4 text-foreground sm:p-6"
      >
        {/* Heading */}
        <h2 className="text-lg sm:text-xl font-bold tracking-tight text-center">
          Can’t find your Stack Symbols?
        </h2>

        {/* Description */}
        <p className="text-sm text-center mt-2">
          Tell us what you&apos;re looking for - we might add it to the library.
        </p>

        {/* Input Section */}
        <form
          className="mt-6 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-2"
          onSubmit={onRequestSubmit}
        >
          {/* Helper text */}
          <label
            htmlFor="request-name"
            className="text-sm text-center sm:text-left sm:whitespace-nowrap"
          >
            I&apos;m looking for
          </label>

          <input
            id="request-name"
            type="text"
            placeholder="e.g. Spotify, Stripe..."
            value={requestedName}
            onChange={(e) => setRequestedName(e.target.value)}
            disabled={submittingRequest}
            className="w-full sm:flex-1 h-10 px-3 rounded-md border border-border bg-background text-base outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/20 sm:text-sm"
          />

          <button
            type="submit"
            disabled={submittingRequest}
            className="w-full sm:w-auto h-10 cursor-pointer px-4 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submittingRequest ? 'Requesting...' : 'Request'}
          </button>
        </form>
      </div>

      <footer className="border-t border-border py-10 mt-16">
        <div className="flex flex-col gap-8">
          {/* Top row */}
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-muted-foreground">
                built by{' '}
                <a
                  href="https://abdulazizsajib.vercel.app/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-foreground border-b border-border hover:border-foreground transition-colors"
                >
                  AbdulAzizSajib
                </a>
                <span> · © {new Date().getFullYear()} all rights reserved</span>
              </p>
            </div>
            {/* Links */}
            <div className="flex items-center gap-6 flex-wrap">
              <a
                href="https://github.com/AbdulAzizSajib"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
                  <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
                </svg>
                GitHub
              </a>

              <a
                href="https://abdulazizsajib.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                >
                  <circle cx="8" cy="8" r="6.5" />
                  <path d="M8 1.5C6 4 5 6 5 8s1 4 3 6.5M8 1.5C10 4 11 6 11 8s-1 4-3 6.5M1.5 8h13" />
                </svg>
                Portfolio
              </a>
            </div>
          </div>

          {/* Bottom row */}
        </div>
      </footer>
    </section>
  );
}
