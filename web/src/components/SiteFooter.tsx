import { Link } from "react-router";
import { HOME_ROUTE, LOGIN_ROUTE } from "../routes.constants.ts";
import { TEXT } from "../text.ts";
import { WHITE_LOGO_URL } from "./layout.constants.ts";
import { SITE_LINKS } from "./site-links.constants.ts";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div>
          <img src={WHITE_LOGO_URL} alt={TEXT.appName} loading="lazy" />
          <p>{TEXT.footer.tagline}</p>
        </div>
        <nav aria-label={TEXT.footer.navLabel}>
          <ul>
            <li>
              <Link to={HOME_ROUTE}>{TEXT.menu.home}</Link>
            </li>
            {SITE_LINKS.map(({ to, label }) => (
              <li key={to}>
                <Link to={to}>{label}</Link>
              </li>
            ))}
            <li>
              <Link to={LOGIN_ROUTE}>{TEXT.menu.logIn}</Link>
            </li>
          </ul>
        </nav>
        <p className="site-footer-note">{TEXT.footer.privacy}</p>
        <p className="site-footer-note">
          {TEXT.footer.copyright(new Date().getFullYear())}
        </p>
      </div>
    </footer>
  );
}
