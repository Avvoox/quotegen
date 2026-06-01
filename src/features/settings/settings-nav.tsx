"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const tabs = [
  { href: "/dashboard/settings",         label: "Company profile", exact: true },
  { href: "/dashboard/settings/profile",  label: "Edit profile" },
];

export function SettingsNav() {
  const pathname = usePathname();
  return (
    <div className="flex gap-1 border-b pb-0">
      {tabs.map((tab) => {
        const active = tab.exact ? pathname === tab.href : pathname.startsWith(tab.href);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={cn(
              "relative pb-3 px-1 text-sm font-medium transition-colors",
              active
                ? "text-foreground after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-foreground after:rounded-full"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {tab.label}
          </Link>
        );
      })}
    </div>
  );
}
