import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { getCurrentUser, logOut, type User } from "../../api/auth.ts";
import { ApiError, toMessage } from "../../api/client.ts";
import {
  createEvent,
  listEvents,
  type EventDetails,
  type OwnedEvent,
} from "../../api/events.ts";
import { HTTP_STATUS } from "../../api/http.constants.ts";
import { Layout } from "../../components/Layout.tsx";
import { formatDate } from "../../format-date.ts";
import { LOGIN_ROUTE } from "../../routes.constants.ts";
import { TEXT } from "../../text.ts";
import { EventForm } from "./EventForm.tsx";

interface Account {
  user: User;
  events: OwnedEvent[];
}

export function EventsPage() {
  const navigate = useNavigate();
  const [account, setAccount] = useState<Account | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [loadCount, setLoadCount] = useState(0);

  const handleError = useCallback(
    (error: unknown) => {
      if (
        error instanceof ApiError &&
        error.status === HTTP_STATUS.unauthorized
      ) {
        navigate(LOGIN_ROUTE, { replace: true });

        return;
      }

      setProblem(toMessage(error));
    },
    [navigate],
  );

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    Promise.all([getCurrentUser(signal), listEvents(signal)]).then(
      ([user, events]) => setAccount({ user, events }),
      (error) => {
        if (!signal.aborted) {
          handleError(error);
        }
      },
    );

    return () => controller.abort();
  }, [handleError, loadCount]);

  function reload() {
    setProblem(null);
    setLoadCount((count) => count + 1);
  }

  async function handleCreate(details: EventDetails) {
    setProblem(null);

    try {
      await createEvent(details);
      setAdding(false);
      // The API decides the order, so ask it for the list again.
      reload();
    } catch (error) {
      handleError(error);
    }
  }

  async function handleLogOut() {
    setProblem(null);

    try {
      await logOut();
      navigate(LOGIN_ROUTE, { replace: true });
    } catch (error) {
      handleError(error);
    }
  }

  return (
    <Layout>
      <h1>{TEXT.events.heading}</h1>

      {problem && (
        <p className="problem" role="alert">
          {problem}
        </p>
      )}

      {!account && !problem && (
        <p className="lead" role="status">
          {TEXT.events.loading}
        </p>
      )}

      {!account && problem && (
        <button type="button" className="button" onClick={reload}>
          {TEXT.tryAgain}
        </button>
      )}

      {account && (
        <>
          {adding ? (
            <EventForm
              onCreate={handleCreate}
              onCancel={() => setAdding(false)}
            />
          ) : (
            <button
              type="button"
              className="button"
              onClick={() => setAdding(true)}
            >
              {TEXT.events.add}
            </button>
          )}

          {account.events.length === 0 ? (
            <p className="lead events-empty">{TEXT.events.none}</p>
          ) : (
            <ul className="events">
              {account.events.map((event) => (
                <li key={event.id}>
                  <strong>{event.name}</strong>
                  <span>{formatDate(event.date)}</span>
                </li>
              ))}
            </ul>
          )}

          <p className="note">{TEXT.events.loggedInAs(account.user.email)}</p>
          <button type="button" className="button-quiet" onClick={handleLogOut}>
            {TEXT.events.logOut}
          </button>
        </>
      )}
    </Layout>
  );
}
