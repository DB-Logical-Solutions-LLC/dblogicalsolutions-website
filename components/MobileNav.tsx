"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { isCurrent, type NavLink } from "@/components/NavLinks";

export default function MobileNav({ links }: { links: NavLink[] }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <div className="self-center md:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen(!open)}
        className="min-h-11 rounded-sm border border-white/30 px-4 text-sm font-semibold text-white hover:bg-white/10"
      >
        {open ? "Close" : "Menu"}
      </button>

      {open && (
        <nav
          id="mobile-menu"
          aria-label="Mobile"
          className="absolute inset-x-0 top-full border-t border-white/10 bg-ink px-5 pb-5 pt-2"
        >
          <ul>
            {links.map((link) => {
              const current = isCurrent(pathname, link.href);

              return (
                <li key={link.href} className="border-b border-white/10">
                  <Link
                    href={link.href}
                    onClick={() => setOpen(false)}
                    aria-current={current ? "page" : undefined}
                    className={`block border-l-4 px-3 py-3 text-base text-white ${
                      current
                        ? "border-brand bg-white/10 font-semibold"
                        : "border-transparent font-medium"
                    }`}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
          <Link
            href="/contact"
            onClick={() => setOpen(false)}
            className="btn btn-light mt-5 w-full"
          >
            Discuss a project
          </Link>
        </nav>
      )}
    </div>
  );
}
