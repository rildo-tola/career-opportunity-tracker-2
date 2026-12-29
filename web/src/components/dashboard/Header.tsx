import Link from "next/link";
import type { ReactNode } from "react";

interface HeaderProps {
  onOpenMobileMenu: () => void;
  authSlot?: ReactNode;
}

/**
 * Top dashboard header containing the mobile menu trigger,
 * welcome heading, introductory text, auth controls, and the Add Opportunity link.
 */
export function Header({ onOpenMobileMenu, authSlot }: HeaderProps) {
  return (
    <header className="border-b border-stone-200 bg-[#FAF8F5]/90 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="flex items-start gap-3">
          {/* Mobile menu toggle button */}
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="mt-0.5 inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg border border-stone-200 bg-white p-2 text-stone-700 shadow-xs transition-colors hover:bg-stone-100 lg:hidden"
            aria-label="Open navigation menu"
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
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          </button>

          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-stone-900">
              Welcome to your Opportunity Dashboard
            </h1>
            <p className="mt-1 text-sm text-stone-600">
              Organise your internship applications and freelance leads in one
              calm, central workspace.
            </p>
          </div>
        </div>

        {/* Auth controls and primary CTA link to the create-opportunity route */}
        <div className="flex flex-wrap items-center gap-3">
          {authSlot}
          <Link
            href="/opportunities/new"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#1B4332] px-4 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-[#143326] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332]"
          >
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.2}
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 5v14M5 12h14"
              />
            </svg>
            <span>Add Opportunity</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
