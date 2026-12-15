"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export type NavLink = { href: string; label: string };

/** True on the page itself and on anything under it. */
export function isCurrent(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** The desktop menu. The page you are on is a raised tab with a blue edge. */
export default function NavLinks({ links }: { links: NavLink[] }) {
  const pathname = usePathname();

  return links.map((link) => {
    const current = isCurrent(pathname, link.href);

    return (
      <Link
        key={link.href}
        href={link.href}
        aria-current={current ? "page" : undefined}
        className={`flex items-center border-y-4 border-t-transparent px-3 text-[15px] transition-colors lg:px-4 ${
          current
            ? "border-b-brand bg-white/10 font-semibold text-white"
            : "border-b-transparent font-medium text-slate-200 hover:bg-white/5 hover:text-white"
        }`}
      >
        {link.label}
      </Link>
    );
  });
}
