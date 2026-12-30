import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <main className="public-theme flex min-h-screen flex-col items-center justify-center bg-[#EDE9E6] px-4 py-16 text-center text-foreground">
      <Image src="/icon.svg" alt="" width={72} height={72} unoptimized priority />
      <h1 className="mt-8 font-heading text-4xl leading-[1.08] font-bold tracking-[-0.03em] text-balance sm:text-5xl">
        Page not found
      </h1>
      <p className="mt-4 max-w-md text-base leading-relaxed text-pretty text-muted-foreground">
        The page you are looking for does not exist, was moved, or the link is broken.
      </p>
      <Button asChild className="mt-8 h-11 rounded-xl px-5">
        <Link href="/">Browse all icons</Link>
      </Button>
    </main>
  );
}
