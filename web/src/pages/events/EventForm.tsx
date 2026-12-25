import { useState, type FormEvent } from "react";
import type { EventDetails } from "../../api/events.ts";
import { TEXT } from "../../text.ts";
import { EVENT_NAME_MAX_LENGTH, NOT_ONLY_SPACES } from "./events.constants.ts";

interface EventFormProps {
  onCreate: (details: EventDetails) => Promise<void>;
  onCancel: () => void;
}

export function EventForm({ onCreate, onCancel }: EventFormProps) {
  const [sending, setSending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    setSending(true);

    try {
      await onCreate({
        name: String(fields.get("name")),
        date: String(fields.get("date")),
      });
    } finally {
      setSending(false);
    }
  }

  return (
    <form className="panel" onSubmit={handleSubmit}>
      <label className="field">
        <span>{TEXT.events.name}</span>
        <input
          type="text"
          name="name"
          autoComplete="off"
          maxLength={EVENT_NAME_MAX_LENGTH}
          pattern={NOT_ONLY_SPACES}
          title={TEXT.events.nameRule}
          autoFocus
          required
        />
      </label>

      <label className="field">
        <span>{TEXT.events.date}</span>
        <input
          type="date"
          name="date"
          aria-describedby="date-note"
          required
        />
      </label>
      <p className="note field-note" id="date-note">
        {TEXT.events.dateNote}
      </p>

      <button type="submit" className="button" disabled={sending}>
        {sending ? TEXT.events.creating : TEXT.events.create}
      </button>
      <button
        type="button"
        className="button-quiet"
        disabled={sending}
        onClick={onCancel}
      >
        {TEXT.events.cancel}
      </button>
    </form>
  );
}
