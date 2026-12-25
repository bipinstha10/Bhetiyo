import type { ReactNode } from "react";
import { Link } from "react-router";
import { HOME_ROUTE } from "../routes.constants.ts";
import { TEXT } from "../text.ts";
import { LOGO_URL } from "./layout.constants.ts";
import { useScrollToTop } from "./use-scroll-to-top.ts";

interface LayoutProps {
  children: ReactNode;
  action?: ReactNode;
  footer?: ReactNode;
  width?: "narrow" | "full";
  showLogo?: boolean;
}

export function Layout({
  children,
  action,
  footer,
  width = "narrow",
  showLogo = true,
}: LayoutProps) {
  useScrollToTop();

  return (
    <div className={`page-${width}`}>
      <header className="brand">
        {showLogo && (
          <Link className="logo" to={HOME_ROUTE}>
            <img src={LOGO_URL} alt={TEXT.appName} />
          </Link>
        )}
        {action}
      </header>
      <main>{children}</main>
      {footer}
    </div>
  );
}
