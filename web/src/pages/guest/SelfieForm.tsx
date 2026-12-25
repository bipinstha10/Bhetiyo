import { useRef, type ChangeEvent } from "react";
import { TEXT } from "../../text.ts";

// Leaving out HEIC makes iPhones hand over a JPEG instead.
const ACCEPTED_TYPES = "image/jpeg,image/png";

interface SelfieFormProps {
  agreed: boolean;
  problem: string | null;
  onAgree: (agreed: boolean) => void;
  onSelfie: (selfie: File) => void;
}

export function SelfieForm({
  agreed,
  problem,
  onAgree,
  onSelfie,
}: SelfieFormProps) {
  const camera = useRef<HTMLInputElement>(null);
  const gallery = useRef<HTMLInputElement>(null);

  function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (file && agreed) {
      onSelfie(file);
    }
  }

  return (
    <>
      <h1>{TEXT.guest.heading}</h1>
      <p className="lead">{TEXT.guest.intro}</p>

      {problem && (
        <p className="problem" role="alert">
          {problem}
        </p>
      )}

      <label className="consent">
        <input
          type="checkbox"
          checked={agreed}
          onChange={(event) => onAgree(event.target.checked)}
        />
        <span>{TEXT.guest.consent}</span>
      </label>

      <button
        type="button"
        className="button"
        disabled={!agreed}
        onClick={() => camera.current?.click()}
      >
        {TEXT.guest.takeSelfie}
      </button>
      <button
        type="button"
        className="button-quiet"
        disabled={!agreed}
        onClick={() => gallery.current?.click()}
      >
        {TEXT.guest.choosePhoto}
      </button>

      <p className="note">{TEXT.guest.privacy}</p>

      <input
        ref={camera}
        type="file"
        accept={ACCEPTED_TYPES}
        capture="user"
        hidden
        onChange={handleFile}
      />
      <input
        ref={gallery}
        type="file"
        accept={ACCEPTED_TYPES}
        hidden
        onChange={handleFile}
      />
    </>
  );
}
