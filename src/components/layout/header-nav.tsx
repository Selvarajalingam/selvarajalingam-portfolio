"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { isCurrent } from "./site-menu";

const chapters = ["teach", "build", "create", "innovate"];
const pages = [{ href: "/work", label: "Work" }, { href: "/about", label: "About" }, { href: "/ventures", label: "Ventures" }, { href: "/services", label: "Services" }];

/** The homepage is navigated by chapter; every other page by section of the site. */
export function HeaderNav() {
  const pathname = usePathname() ?? "/";
  if (pathname === "/") return <nav className="header-nav chapters" aria-label="Chapters" data-tint="">{chapters.map((chapter) => <a key={chapter} href={`#${chapter}`} data-chapter="">{chapter}.</a>)}</nav>;
  return <nav className="header-nav" aria-label="Main navigation" data-tint="">{pages.map((page) => <Link key={page.href} href={page.href} aria-current={isCurrent(pathname, page.href) ? "page" : undefined}>{page.label}</Link>)}</nav>;
}
