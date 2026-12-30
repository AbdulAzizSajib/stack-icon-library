import { SvgGridSkeleton } from './_components/SvgGrid';

export default function Loading() {
  return (
    <section
      className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6"
      role="status"
      aria-label="Loading symbols"
    >
      <div className="animate-pulse motion-reduce:animate-none">
        <div className="h-10 w-40 rounded-lg bg-muted" />
        <div className="flex flex-col items-center pt-10 pb-4 sm:pt-14 sm:pb-6">
          <div className="h-20 w-full max-w-2xl rounded-xl bg-muted sm:h-26 md:h-32" />
          <div className="mt-4 h-13 w-full max-w-lg rounded-lg bg-muted" />
          <div className="mt-8 h-14.5 w-full max-w-xl rounded-2xl bg-muted" />
          <div className="mt-3 h-9 w-72 rounded-lg bg-muted" />
          <div className="mt-5 h-5 w-64 rounded bg-muted" />
        </div>
      </div>
      <SvgGridSkeleton />
    </section>
  );
}
