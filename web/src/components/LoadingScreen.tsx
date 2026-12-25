import type { ReactNode } from "react";
import { SHOTS } from "./loading-screen.constants.ts";

// Photos land on a pile like a burst of quick shots until the wait is over.
export function LoadingScreen({ children }: { children: ReactNode }) {
  return (
    <div className="loading" role="status">
      <div className="shots" aria-hidden="true">
        {SHOTS.map((photo) => (
          <img key={photo} src={photo} alt="" />
        ))}
      </div>
      {children}
    </div>
  );
}
