import { useEffect, useState } from "react";
import { generatePath, Link, useNavigate } from "react-router";
import { getCurrentUser, logOut, type User } from "../../api/auth.ts";
import {
  createEvent,
  listEvents,
  type EventDetails,
  type OwnedEvent,
} from "../../api/events.ts";
import { Layout } from "../../components/Layout.tsx";
import { LoadingScreen } from "../../components/LoadingScreen.tsx";
import { formatDate } from "../../format-date.ts";
import {
  EVENT_ROUTE,
  EVENTS_ROUTE,
  LOGIN_ROUTE,
} from "../../routes.constants.ts";
import { TEXT } from "../../text.ts";
import { EventForm } from "./EventForm.tsx";
import { useProblem } from "./use-problem.ts";

interface Account {
  user: User;
  events: OwnedEvent[];
}

export function EventsPage() {
  const navigate = useNavigate();
  const [account, setAccount] = useState<Account | null>(null);
  const { problem, clearProblem, handleError } = useProblem();
  const [adding, setAdding] = useState(false);
  const [loadCount, setLoadCount] = useState(0);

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
    clearProblem();
    setLoadCount((count) => count + 1);
  }

  async function handleCreate(details: EventDetails) {
    clearProblem();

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
    clearProblem();

    try {
      await logOut();
      navigate(LOGIN_ROUTE, { replace: true });
    } catch (error) {
      handleError(error);
    }
  }

  return (
    <Layout logoRoute={EVENTS_ROUTE}>
      <h1>{TEXT.events.heading}</h1>

      {problem && (
        <p className="problem" role="alert">
          {problem}
        </p>
      )}

      {!account && !problem && (
        <LoadingScreen>
          <p className="lead">{TEXT.events.loading}</p>
        </LoadingScreen>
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
              submitText={TEXT.events.create}
              sendingText={TEXT.events.creating}
              onSubmit={handleCreate}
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
                  <Link to={generatePath(EVENT_ROUTE, { eventId: event.id })}>
                    <strong>{event.name}</strong>
                    <span>{formatDate(event.date)}</span>
                  </Link>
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
