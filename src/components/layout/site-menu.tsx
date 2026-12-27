"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { navigation } from "@/lib/navigation";
import type { PortfolioContent } from "@/lib/content/schema";

export function isCurrent(pathname: string, href: string) { return pathname === href || (href !== "/" && pathname.startsWith(`${href}/`)); }

export function SiteMenu({ name, email, social, resume }: { name: string; email: string; social: PortfolioContent["social"]; resume: PortfolioContent["resume"] }) {
  const pathname = usePathname() ?? "/";
  const dialog = useRef<HTMLDialogElement>(null); const trigger = useRef<HTMLButtonElement>(null); const closer = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const leaving = useRef<Animation | null>(null);
  /** The opening circle in reverse: the menu shrinks back into the corner it came from, then the dialog closes. */
  function close() {
    const menu = dialog.current;
    if (!menu?.open || leaving.current) return;
    if (typeof menu.animate !== "function" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) { menu.close(); return; }
    const shape = getComputedStyle(menu).clipPath; // part-way through opening, start from there
    const corner = "calc(100% - 60px) 38px";
    leaving.current = menu.animate([{ clipPath: shape.startsWith("circle") ? shape : `circle(150% at ${corner})` }, { clipPath: `circle(0% at ${corner})` }], { duration: 950, easing: "cubic-bezier(.3, 0, .1, 1)", fill: "forwards" });
    leaving.current.onfinish = () => menu.close();
  }
  function show() { dialog.current?.showModal(); document.body.style.overflow = "hidden"; window.dispatchEvent(new Event("selva:menu-open")); setOpen(true); closer.current?.focus(); }
  function restore() { leaving.current?.cancel(); leaving.current = null; document.body.style.overflow = ""; window.dispatchEvent(new Event("selva:menu-close")); setOpen(false); trigger.current?.focus({ preventScroll: true }); }
  useEffect(() => { if (dialog.current?.open && !leaving.current) dialog.current.close(); }, [pathname]);
  useEffect(() => () => { document.body.style.overflow = ""; }, []);
  function keepFocus(event: KeyboardEvent) {
    if (event.key !== "Tab") return;
    const controls = dialog.current?.querySelectorAll<HTMLElement>("a[href], button"); const first = controls?.[0]; const last = controls?.[controls.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
  }
  return <>
    <button className="menu-trigger" ref={trigger} type="button" aria-label="Open menu" aria-expanded={open} aria-controls="site-menu" aria-haspopup="dialog" onClick={show}>Menu</button>
    <dialog className="menu" id="site-menu" ref={dialog} aria-label="Site menu" onClose={restore} onCancel={(event) => { event.preventDefault(); close(); }} onKeyDown={keepFocus} data-lenis-prevent>
      <div className="menu-top"><span aria-hidden="true">{name}</span><button className="menu-trigger" ref={closer} type="button" aria-label="Close menu" onClick={close}>Close</button></div>
      <nav aria-label="All pages">{navigation.map((item) => <Link key={item.href} href={item.href} aria-current={isCurrent(pathname, item.href) ? "page" : undefined} onClick={close}>{item.label}</Link>)}</nav>
      <div className="menu-foot"><a href={`mailto:${email}`}>{email}</a><div>{social.map((link) => <a key={link.label} href={link.url} target="_blank" rel="noopener noreferrer">{link.label}<span className="sr-only"> (opens in a new tab)</span></a>)}{resume && <a href={resume.src} target="_blank" rel="noopener noreferrer">Resume<span className="sr-only"> (opens in a new tab)</span></a>}</div></div>
    </dialog>
  </>;
}
