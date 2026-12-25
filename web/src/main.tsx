import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router";
import { GuestPage } from "./pages/guest/GuestPage.tsx";
import { MessagePage } from "./pages/MessagePage.tsx";
import { GUEST_ROUTE, HOME_ROUTE } from "./routes.constants.ts";
import "./styles.css";
import { TEXT } from "./text.ts";

const router = createBrowserRouter([
  { path: HOME_ROUTE, element: <MessagePage {...TEXT.home} /> },
  { path: GUEST_ROUTE, element: <GuestPage /> },
  { path: "*", element: <MessagePage {...TEXT.notFound} /> },
]);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
