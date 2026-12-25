import { useLayoutEffect } from "react";
import { useLocation, useNavigationType } from "react-router";

// A link opens its page at the top. Going back, and links within a page,
// are left to the browser.
export function useScrollToTop() {
  const { key } = useLocation();
  const navigationType = useNavigationType();

  useLayoutEffect(() => {
    if (navigationType !== "POP") {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [key, navigationType]);
}
