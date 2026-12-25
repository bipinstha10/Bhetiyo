import { useEffect, useState } from "react";
import { getCurrentUser, type User } from "../../api/auth.ts";
import {
  createEvent,
  listEvents,
  type EventDetails,
  type OwnedEvent,
} from "../../api/events.ts";
import { DashboardLayout } from "../../components/DashboardLayout.tsx";
import { PlusIcon } from "../../components/icons.tsx";
import { LoadingScreen } from "../../components/LoadingScreen.tsx";
import { Modal } from "../../components/Modal.tsx";
import { TEXT } from "../../text.ts";
import { EventForm } from "./EventForm.tsx";
import { EventsOverview } from "./EventsOverview.tsx";
import { useLogOut } from "./use-log-out.ts";
import { useProblem } from "./use-problem.ts";

interface Account {
  user: User;
  events: OwnedEvent[];
}

export function EventsPage() {
  const [account, setAccount] = useState<Account | null>(null);
  const { problem, clearProblem, handleError } = useProblem();
  const handleLogOut = useLogOut(handleError);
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

  function openForm() {
    clearProblem();
    setAdding(true);
  }

  function closeForm() {
    clearProblem();
    setAdding(false);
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

  const problemMessage = problem && (
    <p className="problem" role="alert">
      {problem}
    </p>
  );

  return (
    <DashboardLayout email={account?.user.email} onLogOut={handleLogOut}>
      <div className="dashboard-header">
        <h1>{TEXT.events.heading}</h1>
        {account && (
          <button type="button" className="button" onClick={openForm}>
            <PlusIcon />
            {TEXT.events.add}
          </button>
        )}
      </div>

      {!adding && problemMessage}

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

      {account && adding && (
        <Modal title={TEXT.events.add} onClose={closeForm}>
          {problemMessage}
          <EventForm
            submitText={TEXT.events.create}
            submitIcon={<PlusIcon />}
            sendingText={TEXT.events.creating}
            onSubmit={handleCreate}
          />
        </Modal>
      )}

      {account &&
        (account.events.length === 0 ? (
          <p className="lead events-empty">{TEXT.events.none}</p>
        ) : (
          <EventsOverview events={account.events} />
        ))}
    </DashboardLayout>
  );
}
