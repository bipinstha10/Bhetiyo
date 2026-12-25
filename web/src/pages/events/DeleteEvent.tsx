import { useState } from "react";
import { useNavigate } from "react-router";
import { deleteEvent, type OwnedEvent } from "../../api/events.ts";
import { EVENTS_ROUTE } from "../../routes.constants.ts";
import { TEXT } from "../../text.ts";
import { useProblem } from "./use-problem.ts";

export function DeleteEvent({ event }: { event: OwnedEvent }) {
  const navigate = useNavigate();
  const { problem, clearProblem, handleError } = useProblem();
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    if (!window.confirm(TEXT.event.confirmDeleteEvent(event.name))) {
      return;
    }

    clearProblem();
    setDeleting(true);

    try {
      await deleteEvent(event.id);
      navigate(EVENTS_ROUTE, { replace: true });
    } catch (error) {
      setDeleting(false);
      handleError(error);
    }
  }

  return (
    <div className="delete-event">
      {problem && (
        <p className="problem" role="alert">
          {problem}
        </p>
      )}
      <button
        type="button"
        className="button-quiet button-danger"
        disabled={deleting}
        onClick={handleDelete}
      >
        {deleting ? TEXT.event.deletingEvent : TEXT.event.deleteEvent}
      </button>
    </div>
  );
}
