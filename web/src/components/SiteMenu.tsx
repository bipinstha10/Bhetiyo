import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { LOGIN_ROUTE } from "../routes.constants.ts";
import { TEXT } from "../text.ts";
import { ICON_URL } from "./layout.constants.ts";
import { SITE_LINKS } from "./site-links.constants.ts";

// The header of the public pages: a menu in the middle and the login link.
export function SiteMenu() {
  const menu = useRef<HTMLElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) {
      return;
    }

    function closeOutside(event: Event) {
      if (!menu.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    }

    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    document.addEventListener("keydown", closeOnEscape);

    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  return (
    <>
      <nav ref={menu} className="site-menu">
        <button
          ref={button}
          type="button"
          className="site-menu-button"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          <img src={ICON_URL} alt="" />
          {TEXT.menu.open}
        </button>
        {/* Always here, so that it can close smoothly. Hidden by the styles. */}
        <div className="site-menu-panel">
          <ul className="site-menu-list">
            {SITE_LINKS.map(({ to, label }) => (
              <li key={to}>
                <Link to={to} onClick={() => setOpen(false)}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </nav>
      <Link className="site-login" to={LOGIN_ROUTE}>
        {TEXT.menu.logIn}
      </Link>
    </>
  );
}
