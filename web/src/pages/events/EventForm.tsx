import { useState, type FormEvent, type ReactNode } from "react";
import type { EventDetails } from "../../api/events.ts";
import { TEXT } from "../../text.ts";
import { EVENT_NAME_MAX_LENGTH, NOT_ONLY_SPACES } from "./events.constants.ts";

interface EventFormProps {
  initial?: EventDetails;
  submitText: string;
  submitIcon?: ReactNode;
  sendingText: string;
  onSubmit: (details: EventDetails) => Promise<void>;
  // Left out where the form can be closed in another way.
  onCancel?: () => void;
}

export function EventForm({
  initial,
  submitText,
  submitIcon,
  sendingText,
  onSubmit,
  onCancel,
}: EventFormProps) {
  const [sending, setSending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    setSending(true);

    try {
      await onSubmit({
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
          defaultValue={initial?.name}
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
          defaultValue={initial?.date}
          aria-describedby="date-note"
          required
        />
      </label>
      <p className="note field-note" id="date-note">
        {TEXT.events.dateNote}
      </p>

      <button type="submit" className="button" disabled={sending}>
        {submitIcon}
        {sending ? sendingText : submitText}
      </button>
      {onCancel && (
        <button
          type="button"
          className="button-quiet"
          disabled={sending}
          onClick={onCancel}
        >
          {TEXT.events.cancel}
        </button>
      )}
    </form>
  );
}
