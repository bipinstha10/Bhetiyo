import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { toMessage } from "../../api/client.ts";
import { uploadPhoto, type EventPhoto } from "../../api/photos.ts";
import { TEXT } from "../../text.ts";
import { PHOTO_MAX_BYTES, PHOTO_TYPE } from "./events.constants.ts";
import { isLoggedOut } from "./use-problem.ts";

interface PhotoUploadProps {
  eventId: string;
  onUploaded: (photo: EventPhoto) => void;
  onLoggedOut: (error: unknown) => void;
}

interface Refusal {
  name: string;
  reason: string;
}

export function PhotoUpload({
  eventId,
  onUploaded,
  onLoggedOut,
}: PhotoUploadProps) {
  const picker = useRef<HTMLInputElement>(null);
  const upload = useRef<AbortController>(null);
  const [progress, setProgress] = useState<string | null>(null);
  const [uploaded, setUploaded] = useState(0);
  const [refusals, setRefusals] = useState<Refusal[]>([]);
  const uploading = progress !== null;

  useEffect(() => () => upload.current?.abort(), []);

  useEffect(() => {
    if (!uploading) {
      return;
    }

    const askFirst = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", askFirst);

    return () => window.removeEventListener("beforeunload", askFirst);
  }, [uploading]);

  async function uploadAll(files: File[]) {
    const { signal } = (upload.current = new AbortController());
    setUploaded(0);
    setRefusals([]);

    // One at a time, so a slow connection finishes some photos rather than none.
    for (const [index, file] of files.entries()) {
      setProgress(TEXT.event.uploading(index + 1, files.length));

      try {
        if (file.size > PHOTO_MAX_BYTES) {
          refuse(file, TEXT.event.tooLarge);
          continue;
        }

        onUploaded(await uploadPhoto(eventId, file, signal));
        setUploaded((count) => count + 1);
      } catch (error) {
        if (signal.aborted) {
          return;
        }

        if (isLoggedOut(error)) {
          onLoggedOut(error);

          return;
        }

        refuse(file, toMessage(error));
      }
    }

    setProgress(null);
  }

  function refuse({ name }: File, reason: string) {
    setRefusals((current) => [...current, { name, reason }]);
  }

  function handleFiles(event: ChangeEvent<HTMLInputElement>) {
    const files = [...(event.target.files ?? [])];
    event.target.value = "";

    if (files.length > 0) {
      void uploadAll(files);
    }
  }

  return (
    <>
      <button
        type="button"
        className="button"
        disabled={uploading}
        onClick={() => picker.current?.click()}
      >
        {progress ?? TEXT.event.choose}
      </button>
      <p className="note" role="status">
        {uploading && TEXT.event.keepOpen}
        {!uploading && uploaded === 0 && TEXT.event.chooseHint}
        {!uploading && uploaded === 1 && TEXT.event.uploadedOne}
        {!uploading && uploaded > 1 && TEXT.event.uploadedMany(uploaded)}
      </p>

      {refusals.length > 0 && (
        <div className="problem refused" role="alert">
          {TEXT.event.refused}
          <ul>
            {refusals.map(({ name, reason }, index) => (
              <li key={index}>
                {name}: {reason}
              </li>
            ))}
          </ul>
        </div>
      )}

      <input
        ref={picker}
        type="file"
        accept={PHOTO_TYPE}
        multiple
        hidden
        onChange={handleFiles}
      />
    </>
  );
}
