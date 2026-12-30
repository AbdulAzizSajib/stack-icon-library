'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BarChart3,
  Inbox,
  LayoutDashboard,
  LogOut,
  type LucideIcon,
  Shapes,
  Sparkles,
  Users,
} from 'lucide-react';
import type { ReactNode } from 'react';

import { usePendingRequestCount } from '@/hooks/useRequestSvg';
import { cn } from '@/lib/utils';

type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  exact?: boolean;
};

const navigation: NavItem[] = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { href: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  { href: '/admin/svg', label: 'SVG', icon: Shapes },
  { href: '/admin/requests', label: 'Requests', icon: Inbox },
  { href: '/admin/users', label: 'Users', icon: Users },
];

function isActivePath(pathname: string, item: NavItem) {
  if (item.exact) {
    return pathname === item.href;
  }
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const pendingRequests = usePendingRequestCount();

  return (
    <div className="min-h-screen">
      <div className="mx-auto flex min-h-screen  flex-col lg:flex-row">
        <aside className="border-border/70 bg-background/85 backdrop-blur  lg:sticky lg:top-0 lg:h-screen lg:w-72 lg:border-r">
          <div className="flex h-full flex-col gap-6 p-5">
            <div className="flex items-center gap-3 rounded-2xl border border-border/70 bg-card px-4 py-4 shadow-sm">
              <div className="flex size-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-md shadow-primary/15">
                <Sparkles className="size-5" />
              </div>
              <div>
                <p className="font-heading text-lg font-semibold">Stack Symbols</p>
                <p className="text-sm text-muted-foreground">Admin workspace</p>
              </div>
            </div>

            <nav className="grid gap-1">
              {navigation.map((item) => {
                const active = isActivePath(pathname, item);
                const Icon = item.icon;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      'group flex items-center gap-3 rounded-xl border px-3 py-3 text-sm font-medium transition-all',
                      active
                        ? 'border-primary/20 bg-primary/10 text-primary shadow-sm'
                        : 'border-transparent text-muted-foreground hover:border-border hover:bg-muted/50 hover:text-foreground'
                    )}
                  >
                    <span
                      className={cn(
                        'flex size-9 items-center justify-center rounded-lg transition-colors',
                        active
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted text-muted-foreground group-hover:bg-background'
                      )}
                    >
                      <Icon className="size-4" />
                    </span>
                    <span>{item.label}</span>
                    {item.href === '/admin/requests' && pendingRequests ? (
                      <span className="ml-auto rounded-full bg-amber-500/15 px-2 py-0.5 text-xs font-semibold text-amber-800 dark:text-amber-300">
                        {pendingRequests}
                        <span className="sr-only"> pending</span>
                      </span>
                    ) : null}
                  </Link>
                );
              })}

              <form action="/admin/logout" method="POST">
                <button
                  type="submit"
                  className="group flex w-full items-center gap-3 rounded-xl border border-transparent px-3 py-3 text-sm font-medium text-muted-foreground transition-all hover:border-border hover:bg-muted/50 hover:text-foreground"
                >
                  <span className="flex size-9 items-center justify-center rounded-lg bg-muted text-muted-foreground transition-colors group-hover:bg-background">
                    <LogOut className="size-4" />
                  </span>
                  <span>Logout</span>
                </button>
              </form>
            </nav>
          </div>
        </aside>

        <main className="flex-1 px-4 py-4 sm:px-6 lg:px-8 lg:py-6">
          <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
