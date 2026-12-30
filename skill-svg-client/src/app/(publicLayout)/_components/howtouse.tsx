import React from 'react';
import Image from 'next/image';

const roles = [
  {
    title: 'Frontend developer',
    icons: 'typescript,react,next,tailwind',
  },
  {
    title: 'Backend developer',
    icons: 'go,python,nodejs,postgresql',
  },
  {
    title: 'DevOps engineer',
    icons: 'docker,kubernetes,linux,github',
  },
];

const steps = [
  {
    title: 'Search for icons',
    desc: 'Use the search bar to find icons by name — react, docker, python, and more.',
  },
  {
    title: 'Click to select',
    desc: 'Click any icon to add it to your selection. A highlight ring appears. Click again to deselect.',
  },
  {
    title: 'Review in the floating bar',
    desc: 'Your selected icons appear in the bar at the bottom. Click one there to remove it.',
  },
  {
    title: 'Copy the URL',
    desc: 'Hit "Copy URL" to get a single link that loads all your icons — perfect for a README or portfolio.',
  },
];

export default function HowToUse() {
  return (
    <div id="how-to-use" className="max-w-2xl mx-auto scroll-mt-6 py-10 flex flex-col gap-12">
      {/* Steps */}
      <div>
        <h2 className="text-xl font-bold text-foreground mb-2">How to use</h2>
        <div className="flex flex-col">
          {steps.map((step, i) => (
            <div key={i} className="flex gap-4 py-4 border-b border-border last:border-none">
              <div className="size-7 rounded-full border border-border flex items-center justify-center text-xs font-medium text-muted-foreground shrink-0 mt-0.5">
                {i + 1}
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-sm font-medium text-foreground">{step.title}</span>
                <span className="text-sm text-muted-foreground leading-relaxed">{step.desc}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Example URL */}
      <div>
        <h3 className="mb-3 text-base font-medium text-foreground">Example URL</h3>
        <div className="rounded-lg border border-border bg-muted/40 px-4 py-3 font-mono text-xs text-muted-foreground break-all leading-relaxed">
          https://stack-symbols.vercel.app/svg/
          <span className="text-emerald-800 font-medium">react,next,tailwind,typescript</span>
          ?w=64&h=64
        </div>
      </div>

      {/* Use cases */}
      <div>
        <h3 className="mb-3 text-base font-medium text-foreground">Use cases</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 ">
          {roles.map((role) => (
            <div
              key={role.title}
              className="rounded-xl border border-border bg-[#f1edeb] p-4 flex flex-col gap-3"
            >
              <span className="text-sm text-center font-medium text-foreground">{role.title}</span>
              <div className="flex justify-center py-2">
                <Image
                  src={`https://stack-symbols.vercel.app/svg/${role.icons}?w=64&h=64`}
                  alt={role.title}
                  width={64}
                  height={64}
                  className="h-8 w-auto"
                  unoptimized
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
