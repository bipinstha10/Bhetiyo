import { useRef, useState } from "react";
import { generatePath } from "react-router";
import { replaceGuestLink, type OwnedEvent } from "../../api/events.ts";
import { copyText } from "../../copy-text.ts";
import { GUEST_ROUTE } from "../../routes.constants.ts";
import { TEXT } from "../../text.ts";
import { QrCode } from "./QrCode.tsx";
import { useProblem } from "./use-problem.ts";

interface GuestLinkProps {
  event: OwnedEvent;
  onReplaced: (guestToken: string) => void;
}

function toGuestUrl(guestToken: string): string {
  return `${window.location.origin}${generatePath(GUEST_ROUTE, { guestToken })}`;
}

export function GuestLink({ event, onReplaced }: GuestLinkProps) {
  const link = useRef<HTMLInputElement>(null);
  const { problem, clearProblem, handleError } = useProblem();
  const [sending, setSending] = useState(false);
  const [copyResult, setCopyResult] = useState<string | null>(null);
  const url = event.guestToken && toGuestUrl(event.guestToken);

  async function replace() {
    clearProblem();
    setCopyResult(null);
    setSending(true);

    try {
      onReplaced(await replaceGuestLink(event.id));
    } catch (error) {
      handleError(error);
    } finally {
      setSending(false);
    }
  }

  function handleReplace() {
    if (window.confirm(TEXT.guestLink.confirmReplace)) {
      void replace();
    }
  }

  async function handleCopy() {
    if (link.current) {
      const copied = await copyText(link.current);
      setCopyResult(
        copied ? TEXT.guestLink.copied : TEXT.guestLink.copyFailed,
      );
    }
  }

  async function handleShare(shareUrl: string) {
    try {
      await navigator.share({ title: event.name, url: shareUrl });
    } catch {
      // Closing the share sheet also ends up here, and copying still works.
    }
  }

  return (
    <section className="panel guest-link">
      <h2>{TEXT.guestLink.heading}</h2>
      <p className="note">
        {url ? TEXT.guestLink.warning : TEXT.guestLink.intro}
      </p>

      {problem && (
        <p className="problem" role="alert">
          {problem}
        </p>
      )}

      {url ? (
        <>
          <label className="field">
            <span>{TEXT.guestLink.label}</span>
            <input
              ref={link}
              type="text"
              value={url}
              readOnly
              onFocus={(focus) => focus.target.select()}
            />
          </label>

          {"share" in navigator && (
            <button
              type="button"
              className="button"
              disabled={sending}
              onClick={() => handleShare(url)}
            >
              {TEXT.guestLink.share}
            </button>
          )}
          <button
            type="button"
            className={"share" in navigator ? "button-quiet" : "button"}
            disabled={sending}
            onClick={handleCopy}
          >
            {copyResult ?? TEXT.guestLink.copy}
          </button>
          <span className="visually-hidden" role="status">
            {copyResult}
          </span>
          <details className="qr-details">
            <summary>{TEXT.guestLink.showQr}</summary>
            <QrCode url={url} eventName={event.name} />
          </details>
          <button
            type="button"
            className="button-quiet"
            disabled={sending}
            onClick={handleReplace}
          >
            {sending ? TEXT.guestLink.creating : TEXT.guestLink.replace}
          </button>
        </>
      ) : (
        <button
          type="button"
          className="button"
          disabled={sending}
          onClick={replace}
        >
          {sending ? TEXT.guestLink.creating : TEXT.guestLink.create}
        </button>
      )}
    </section>
  );
}
