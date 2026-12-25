import { useRef, useState } from "react";
import { generatePath } from "react-router";
import { replaceGuestLink, type OwnedEvent } from "../../api/events.ts";
import { Modal } from "../../components/Modal.tsx";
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
  const [copied, setCopied] = useState<boolean | null>(null);
  const [showQr, setShowQr] = useState(false);
  const url = event.guestToken && toGuestUrl(event.guestToken);

  async function replace() {
    clearProblem();
    setCopied(null);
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
      setCopied(await copyText(link.current));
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
          <div className="link-row">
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
            <button
              type="button"
              className="button"
              disabled={sending}
              onClick={handleCopy}
            >
              {copied ? TEXT.guestLink.copied : TEXT.guestLink.copy}
            </button>
          </div>
          <p
            className={copied === false ? "note copy-failed" : "visually-hidden"}
            role="status"
          >
            {copied && TEXT.guestLink.copied}
            {copied === false && TEXT.guestLink.copyFailed}
          </p>

          {"share" in navigator && (
            <button
              type="button"
              className="button-quiet"
              disabled={sending}
              onClick={() => handleShare(url)}
            >
              {TEXT.guestLink.share}
            </button>
          )}

          <div className="button-row">
            <button
              type="button"
              className="button-quiet"
              aria-haspopup="dialog"
              onClick={() => setShowQr(true)}
            >
              {TEXT.guestLink.showQr}
            </button>
            <button
              type="button"
              className="button-quiet"
              disabled={sending}
              onClick={handleReplace}
            >
              {sending ? TEXT.guestLink.creating : TEXT.guestLink.replace}
            </button>
          </div>

          {showQr && (
            <Modal
              title={TEXT.guestLink.showQr}
              onClose={() => setShowQr(false)}
            >
              <QrCode url={url} eventName={event.name} />
            </Modal>
          )}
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
