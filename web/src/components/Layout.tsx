import type { ReactNode } from "react";
import { TEXT } from "../text.ts";

export function Layout({ children }: { children: ReactNode }) {
  return (
    <>
      <div className="garland" aria-hidden="true" />
      <header className="brand">{TEXT.appName}</header>
      <main>{children}</main>
    </>
  );
}
