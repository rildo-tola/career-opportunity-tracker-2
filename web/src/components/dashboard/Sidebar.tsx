import { useEffect } from "react";
import Link from "next/link";
import type { NavItem, NavItemId } from "@/types/opportunity";

interface SidebarProps {
  navItems: NavItem[];
  activeItemId: NavItemId;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
}

function getNavHref(id: NavItemId): string | null {
  switch (id) {
    case "overview":
      return "/";
    case "internships":
      return "/?type=Internship";
    case "freelance":
      return "/?type=Freelance";
    case "settings":
      return null;
  }
}

/**
 * Renders the primary navigation sidebar.
 * On desktop (lg+), it stays visible as a left column.
 * On smaller screens, it renders as a slide-over drawer controlled by isMobileOpen.
 */
export function Sidebar({
  navItems,
  activeItemId,
  isMobileOpen,
  onCloseMobile,
}: SidebarProps) {
  useEffect(() => {
    if (!isMobileOpen) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onCloseMobile();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMobileOpen, onCloseMobile]);

  const navContent = (
    <div className="flex h-full flex-col justify-between bg-[#1B4332] px-4 py-6 text-stone-100">
      <div>
        {/* Brand mark */}
        <div className="flex items-center justify-between px-2 pb-6 border-b border-white/15">
          <div className="flex items-center gap-3">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/15 text-sm font-semibold text-white"
              aria-hidden="true"
            >
              CT
            </div>
            <div>
              <p className="text-sm font-semibold tracking-tight text-white">
                Career Tracker
              </p>
              <p className="text-xs text-emerald-200/80">Version 2.0</p>
            </div>
          </div>

          {/* Close button only shown inside the mobile drawer */}
          <button
            type="button"
            onClick={onCloseMobile}
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg p-2 text-emerald-100 hover:bg-white/10 lg:hidden"
            aria-label="Close navigation menu"
          >
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Navigation links */}
        <nav aria-label="Dashboard navigation" className="mt-6 space-y-1.5">
          {navItems.map((item) => {
            const isActive = item.id === activeItemId;
            const href = getNavHref(item.id);
            const itemClasses = `flex min-h-11 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
              isActive
                ? "bg-white/15 text-white shadow-sm"
                : "text-emerald-100/80 hover:bg-white/10 hover:text-white"
            }`;

            if (href === null) {
              return (
                <a
                  key={item.id}
                  href="#"
                  onClick={(event) => {
                    event.preventDefault();
                    onCloseMobile();
                  }}
                  aria-current={isActive ? "page" : undefined}
                  className={itemClasses}
                >
                  <NavIcon id={item.id} />
                  <span>{item.label}</span>
                </a>
              );
            }

            return (
              <Link
                key={item.id}
                href={href}
                onClick={onCloseMobile}
                aria-current={isActive ? "page" : undefined}
                className={itemClasses}
              >
                <NavIcon id={item.id} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Footer note showing active data source */}
      <div className="rounded-lg border border-white/15 bg-white/5 p-3 text-xs text-emerald-100/80">
        <p className="font-medium text-white">PostgreSQL Connected</p>
        <p className="mt-1 leading-relaxed">
          Showing live records from your database (dev user).
        </p>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0">
        <div className="sticky top-0 h-screen">{navContent}</div>
      </aside>

      {/* Mobile slide-over drawer */}
      {isMobileOpen ? (
        <div
          className="fixed inset-0 z-40 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div
            className="fixed inset-0 bg-stone-900/40 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 w-72 max-w-[80vw] shadow-xl">
            {navContent}
          </div>
        </div>
      ) : null}
    </>
  );
}

function NavIcon({ id }: { id: NavItemId }) {
  const iconClass = "h-4 w-4 shrink-0";

  switch (id) {
    case "overview":
      return (
        <svg
          className={iconClass}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z"
          />
        </svg>
      );
    case "internships":
      return (
        <svg
          className={iconClass}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M20 7H4a2 2 0 00-2 2v10a2 2 0 002 2h16a2 2 0 002-2V9a2 2 0 00-2-2zM16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2"
          />
        </svg>
      );
    case "freelance":
      return (
        <svg
          className={iconClass}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2m16-11a4 4 0 11-8 0 4 4 0 018 0zm6 11v-2a4 4 0 00-3-3.87"
          />
        </svg>
      );
    case "settings":
      return (
        <svg
          className={iconClass}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 15a3 3 0 100-6 3 3 0 000 6z"
          />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"
          />
        </svg>
      );
  }
}
