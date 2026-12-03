"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

interface ClubTab {
  href: string;
  label: string;
  exact?: boolean;
}

export function ClubNavTabs({ tabs }: { tabs: ClubTab[] }) {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Seções do clube"
      className="mt-6 flex flex-wrap gap-1 border-t border-rule pt-4"
    >
      {tabs.map((tab) => {
        const isActive = tab.exact
          ? pathname === tab.href
          : pathname === tab.href || pathname.startsWith(`${tab.href}/`);

        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "rounded-[3px] px-3 py-1.5 text-sm font-medium transition-colors",
              isActive
                ? "bg-paper-shade text-ink underline decoration-ink decoration-2 underline-offset-8"
                : "text-ink-soft hover:bg-paper-shade/60 hover:text-ink-strong",
            )}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
