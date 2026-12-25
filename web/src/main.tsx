import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, Link, RouterProvider } from "react-router";
import { AuthPage } from "./pages/auth/AuthPage.tsx";
import { EventPage } from "./pages/events/EventPage.tsx";
import { EventsPage } from "./pages/events/EventsPage.tsx";
import { GuestPage } from "./pages/guest/GuestPage.tsx";
import { MessagePage } from "./pages/MessagePage.tsx";
import {
  EVENT_ROUTE,
  EVENTS_ROUTE,
  GUEST_ROUTE,
  HOME_ROUTE,
  LOGIN_ROUTE,
  SIGNUP_ROUTE,
} from "./routes.constants.ts";
import "./styles.css";
import { TEXT } from "./text.ts";

const router = createBrowserRouter([
  {
    path: HOME_ROUTE,
    element: (
      <MessagePage {...TEXT.home}>
        <Link className="button-quiet" to={LOGIN_ROUTE}>
          {TEXT.login.fromHome}
        </Link>
      </MessagePage>
    ),
  },
  { path: GUEST_ROUTE, element: <GuestPage /> },
  // Keys keep a problem on one form from showing up on the other.
  { path: LOGIN_ROUTE, element: <AuthPage key="login" mode="login" /> },
  { path: SIGNUP_ROUTE, element: <AuthPage key="signup" mode="signup" /> },
  { path: EVENTS_ROUTE, element: <EventsPage /> },
  { path: EVENT_ROUTE, element: <EventPage /> },
  { path: "*", element: <MessagePage {...TEXT.notFound} /> },
]);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
