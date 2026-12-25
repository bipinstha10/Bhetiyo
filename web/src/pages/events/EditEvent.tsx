import { useState } from "react";
import {
  updateEvent,
  type EventDetails,
  type OwnedEvent,
} from "../../api/events.ts";
import { TEXT } from "../../text.ts";
import { EventForm } from "./EventForm.tsx";
import { isFaceSearchOver } from "./face-retention.ts";
import { useProblem } from "./use-problem.ts";

interface EditEventProps {
  event: OwnedEvent;
  onSaved: (event: OwnedEvent) => void;
}

export function EditEvent({ event, onSaved }: EditEventProps) {
  const { problem, clearProblem, handleError } = useProblem();
  const [editing, setEditing] = useState(false);

  async function handleSubmit(details: EventDetails) {
    clearProblem();

    if (
      details.date !== event.date &&
      isFaceSearchOver(details.date) &&
      !window.confirm(TEXT.event.confirmOldDate)
    ) {
      return;
    }

    try {
      onSaved(await updateEvent(event.id, details));
      setEditing(false);
    } catch (error) {
      handleError(error);
    }
  }

  function close() {
    clearProblem();
    setEditing(false);
  }

  if (!editing) {
    return (
      <button
        type="button"
        className="button-quiet button-small button-inline"
        onClick={() => setEditing(true)}
      >
        {TEXT.event.edit}
      </button>
    );
  }

  return (
    <div className="edit-event">
      {problem && (
        <p className="problem" role="alert">
          {problem}
        </p>
      )}
      <EventForm
        initial={event}
        submitText={TEXT.event.save}
        sendingText={TEXT.event.saving}
        onSubmit={handleSubmit}
        onCancel={close}
      />
    </div>
  );
}
