import { useLayoutEffect, type ReactNode } from "react";
import { Link, useLocation, useNavigationType } from "react-router";
import { HOME_ROUTE } from "../routes.constants.ts";
import { TEXT } from "../text.ts";
import { LOGO_URL } from "./layout.constants.ts";

interface LayoutProps {
  children: ReactNode;
  action?: ReactNode;
  footer?: ReactNode;
  width?: "narrow" | "wide" | "full";
  logoRoute?: string;
  showLogo?: boolean;
}

export function Layout({
  children,
  action,
  footer,
  width = "narrow",
  logoRoute = HOME_ROUTE,
  showLogo = true,
}: LayoutProps) {
  const { key } = useLocation();
  const navigationType = useNavigationType();

  // A link opens its page at the top. Going back, and links within a page,
  // are left to the browser.
  useLayoutEffect(() => {
    if (navigationType !== "POP") {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [key, navigationType]);

  return (
    <div className={`page-${width}`}>
      <header className="brand">
        {showLogo && (
          <Link className="logo" to={logoRoute}>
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
