"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, LogOut } from "lucide-react";

import { Brand } from "@/components/layout/brand";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { mun } from "@/lib/mun";
import { signOut } from "@/lib/supabase/actions";

export type NavbarSession = {
  full_name: string | null;
  role: "student" | "admin" | "super_admin";
} | null;

function initials(name: string | null) {
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  return parts
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join("");
}

export function Navbar({ session }: { session: NavbarSession }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const prevPathname = useRef(pathname);

  // Body scroll lock while the menu is open.
  useEffect(() => {
    if (open) {
      document.documentElement.style.overflow = "hidden";
      document.body.style.overflow = "hidden";
    } else {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
    }
    return () => {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
    };
  }, [open]);

  // Close on Escape and return focus to the toggle synchronously.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    }
    if (open) {
      document.addEventListener("keydown", onKeyDown);
    }
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  // Close when the route changes (back/forward or client-side navigation).
  useEffect(() => {
    if (pathname !== prevPathname.current && open) {
      prevPathname.current = pathname;
      setOpen(false);
      toggleRef.current?.focus();
    }
    prevPathname.current = pathname;
  }, [pathname, open]);

  // Close on browser back/forward (popstate), complementing the usePathname
  // handler above so the menu never stays open across a navigation.
  useEffect(() => {
    function onPopState() {
      setOpen(false);
      toggleRef.current?.focus();
    }
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  // Move focus into the panel when it opens and trap Tab inside it while open.
  useEffect(() => {
    if (!open || !panelRef.current) return;
    const panel = panelRef.current;
    const focusable = panel.querySelectorAll<HTMLElement>('a[href], button');
    if (focusable.length > 0) {
      focusable[0].focus();
    }
    function onTab(event: KeyboardEvent) {
      if (event.key !== "Tab") return;
      event.preventDefault();
      const items = Array.from(panel.querySelectorAll<HTMLElement>('a[href], button'));
      if (items.length === 0) return;
      const current = items.indexOf(document.activeElement as HTMLElement);
      const next = event.shiftKey
        ? items[(current - 1 + items.length) % items.length]
        : items[(current + 1) % items.length];
      next?.focus();
    }
    panel.addEventListener("keydown", onTab);
    return () => panel.removeEventListener("keydown", onTab);
  }, [open]);

  const isAdmin = Boolean(
    session?.role === "admin" || session?.role === "super_admin",
  );

  const navLinks: { href: string; label: string; isNew?: boolean }[] = [
    { href: "/team", label: "Team" },
    { href: "/initiatives", label: "Initiatives" },
    { href: "/events", label: "Events" },
    { href: "/opportunities", label: "Opportunities" },
    // The MUN page carries the same "New" tag as its Initiatives card.
    { href: mun.route, label: "MUN", isNew: mun.showNewBadge },
    { href: "/cotm", label: "Career of the Month" },
    { href: "/resources", label: "Resources" },
    { href: "/about", label: "About" },
    ...(isAdmin ? [{ href: "/admin", label: "Admin" }] : []),
  ];

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface">
      <nav
        className="mx-auto flex h-16 w-full max-w-[96rem] items-center justify-between gap-4 px-4 sm:px-6 xl:grid xl:grid-cols-[1fr_auto_1fr] xl:justify-items-center xl:px-8"
        aria-label="Main"
      >
        <div className="justify-self-start">
          <Brand />
        </div>

        <ul className="hidden items-center gap-0.5 xl:flex">
          {navLinks.map((link) => {
            const active = isActive(link.href);
            return (
              <li key={link.href}>
                <span className="relative inline-flex">
                  <Link
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={`relative rounded-md px-2.5 py-2 text-center text-sm font-medium leading-tight hover:opacity-80 ${
                      active
                        ? "text-primary-text after:absolute after:bottom-0 after:left-2.5 after:right-2.5 after:h-0.5 after:rounded-full after:bg-primary"
                        : "text-text"
                    }`}
                  >
                    {link.label}
                    {link.isNew ? <span className="sr-only"> (new)</span> : null}
                  </Link>
                  {link.isNew ? (
                    <span
                      className="nb-sticker nb-sticker-sm absolute -left-2.5 -top-[9px]"
                      aria-hidden
                    >
                      NEW!
                    </span>
                  ) : null}
                </span>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-2 justify-self-end">
          <ThemeToggle />
          {session ? (
            <>
              <Link
                href="/dashboard"
                aria-label="Dashboard"
                title="Dashboard"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-soft text-xs font-bold text-primary-text sm:hidden"
              >
                {initials(session.full_name)}
              </Link>
              <Link
                href="/dashboard"
                className="hidden items-center gap-2 rounded-lg px-2 py-2 text-text hover:opacity-80 sm:inline-flex"
              >
                <span
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-soft text-xs font-bold text-primary-text"
                  aria-hidden
                >
                  {initials(session.full_name)}
                </span>
                <span className="max-w-[9rem] truncate text-sm font-medium">
                  {session.full_name ?? "Your account"}
                </span>
              </Link>
              <form action={signOut}>
                <button
                  type="submit"
                  className="hidden items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-text-muted hover:opacity-80 sm:inline-flex"
                >
                  <LogOut className="h-4 w-4" aria-hidden />
                  Sign out
                </button>
              </form>
            </>
          ) : (
            <Link
              href="/login"
              className="hidden rounded-full bg-primary px-4 py-2 text-sm font-medium text-on-primary transition-[transform,opacity] duration-150 ease-out hover:-translate-y-px hover:bg-primary-hover hover:opacity-95 sm:inline-flex"
            >
              Sign In
            </Link>
          )}
          <button
            type="button"
            ref={toggleRef}
            onClick={() => setOpen(!open)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md text-text hover:bg-surface-2 xl:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
          >
            {open ? <X className="h-5 w-5" aria-hidden /> : <Menu className="h-5 w-5" aria-hidden />}
          </button>
        </div>
      </nav>

      <div
        id="mobile-menu"
        ref={panelRef}
        inert={!open}
        className={`fixed inset-0 z-40 bg-surface border-t border-border xl:hidden ${
          open
            ? "opacity-100 translate-y-0 pointer-events-auto"
            : "opacity-0 -translate-y-2 pointer-events-none"
        } transition-[opacity,transform] duration-200 motion-safe:duration-200 motion-safe:ease-out`}
        aria-hidden={!open}
      >
        <ul className="mx-auto flex w-full max-w-[96rem] flex-col gap-1 px-4 py-4">
          {navLinks.map((link) => {
            const active = isActive(link.href);
            return (
              <li key={link.href}>
                <span className="relative block">
                  <Link
                    href={link.href}
                    onClick={() => setOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={`relative block rounded-md px-3 py-2.5 text-sm font-medium hover:opacity-80 ${
                      active
                        ? "text-primary-text after:absolute after:bottom-1 after:left-3 after:right-3 after:h-0.5 after:rounded-full after:bg-primary"
                        : "text-text"
                    }`}
                  >
                    {link.label}
                    {link.isNew ? <span className="sr-only"> (new)</span> : null}
                  </Link>
                  {link.isNew ? (
                    <span
                      className="nb-sticker nb-sticker-sm absolute -left-0.5 -top-[5px]"
                      aria-hidden
                    >
                      NEW!
                    </span>
                  ) : null}
                </span>
              </li>
            );
          })}
          <li className="mt-2 border-t border-border pt-3">
            {session ? (
              <div className="space-y-2">
                <Link
                  href="/dashboard"
                  onClick={() => setOpen(false)}
                  className="block rounded-full bg-primary px-4 py-2.5 text-center text-sm font-medium text-on-primary hover:bg-primary-hover"
                >
                  Dashboard
                </Link>
                <form action={signOut}>
                  <button
                    type="submit"
                    className="block w-full rounded-full border border-border px-4 py-2.5 text-center text-sm font-medium text-text hover:bg-surface-2"
                  >
                    Sign out ({session.full_name ?? "your account"})
                  </button>
                </form>
              </div>
            ) : (
              <Link
                href="/login"
                onClick={() => setOpen(false)}
                className="block rounded-full bg-primary px-4 py-2.5 text-center text-sm font-medium text-on-primary hover:bg-primary-hover"
              >
                Sign In
              </Link>
            )}
          </li>
        </ul>
      </div>
    </header>
  );
}
