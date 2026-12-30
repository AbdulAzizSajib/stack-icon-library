import { SvgGridSkeleton } from './_components/SvgGrid';

export default function Loading() {
  return (
    <section
      className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6"
      role="status"
      aria-label="Loading symbols"
    >
      <div className="flex animate-pulse flex-col items-center gap-3 py-2 motion-reduce:animate-none">
        <div className="h-6 w-56 rounded-full bg-muted" />
        <div className="h-11 w-full max-w-xl rounded-md bg-muted" />
        <div className="h-12 w-11/12 max-w-lg rounded-md bg-muted" />
        <div className="h-12 w-52 rounded-md bg-muted" />
      </div>
      <div className="h-12 w-full animate-pulse rounded-xl bg-muted motion-reduce:animate-none sm:w-96" />
      <SvgGridSkeleton />
    </section>
  );
}
