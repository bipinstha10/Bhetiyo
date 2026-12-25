import type { ReactNode } from "react";
import { Link, NavLink } from "react-router";
import { EVENTS_ROUTE } from "../routes.constants.ts";
import { TEXT } from "../text.ts";
import { ICON_URL, LOGO_URL } from "./layout.constants.ts";
import { useScrollToTop } from "./use-scroll-to-top.ts";

interface DashboardLayoutProps {
  children: ReactNode;
  email?: string;
  onLogOut: () => void;
}

export function DashboardLayout({
  children,
  email,
  onLogOut,
}: DashboardLayoutProps) {
  useScrollToTop();

  return (
    <div className="dashboard">
      <header className="dashboard-side">
        <Link className="logo" to={EVENTS_ROUTE}>
          <img src={LOGO_URL} alt={TEXT.appName} />
        </Link>
        <p className="dashboard-label">{TEXT.dashboard.workspaceLabel}</p>
        <nav className="dashboard-nav" aria-label={TEXT.dashboard.navLabel}>
          <NavLink to={EVENTS_ROUTE}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 6h16v14H4zM4 10h16M8 3v5M16 3v5" />
            </svg>
            {TEXT.dashboard.events}
          </NavLink>
        </nav>
        {email && (
          <>
            <p className="dashboard-label">{TEXT.dashboard.accountLabel}</p>
            <details className="dashboard-account">
              <summary>
                <img src={ICON_URL} alt="" />
                {TEXT.dashboard.account}
              </summary>
              <div>
                <p>{email}</p>
                <hr />
                <button type="button" onClick={onLogOut}>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M10 4H5v16h5M9 12h11M16 8l4 4-4 4" />
                  </svg>
                  {TEXT.events.logOut}
                </button>
              </div>
            </details>
          </>
        )}
      </header>
      <main>{children}</main>
    </div>
  );
}
