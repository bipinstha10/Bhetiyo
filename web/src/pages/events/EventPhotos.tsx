import { useState } from "react";
import { deletePhoto, type EventPhoto } from "../../api/photos.ts";
import { TEXT } from "../../text.ts";
import { useProblem } from "./use-problem.ts";

function PhotoTile({ photo, position }: { photo: EventPhoto; position: number }) {
  const [gone, setGone] = useState(false);

  if (photo.status !== "ready" || !photo.previewUrl) {
    return (
      <p className="tile tile-gone">
        {photo.status === "failed" ? TEXT.event.failed : TEXT.event.processing}
      </p>
    );
  }

  if (gone) {
    return <p className="tile tile-gone">{TEXT.event.previewGone}</p>;
  }

  return (
    <div className="tile tile-plain">
      <img
        src={photo.previewUrl}
        alt={TEXT.event.photoAlt(position)}
        loading="lazy"
        onError={() => setGone(true)}
      />
    </div>
  );
}

interface DeleteButtonProps {
  eventId: string;
  photoId: string;
  position: number;
  onDeleted: (photoId: string) => void;
}

function DeleteButton({
  eventId,
  photoId,
  position,
  onDeleted,
}: DeleteButtonProps) {
  const { problem, clearProblem, handleError } = useProblem();
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    if (!window.confirm(TEXT.event.confirmDelete)) {
      return;
    }

    clearProblem();
    setDeleting(true);

    try {
      await deletePhoto(eventId, photoId);
      onDeleted(photoId);
    } catch (error) {
      setDeleting(false);
      handleError(error);
    }
  }

  return (
    <>
      <button
        type="button"
        className="tile-delete"
        aria-label={
          deleting ? TEXT.event.deleting : TEXT.event.deleteLabel(position)
        }
        title={TEXT.event.delete}
        disabled={deleting}
        onClick={handleDelete}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5" />
        </svg>
      </button>
      {problem && (
        <p className="tile-problem" role="alert">
          {problem}
        </p>
      )}
    </>
  );
}

interface EventPhotosProps {
  eventId: string;
  photos: EventPhoto[];
  onDeleted: (photoId: string) => void;
}

export function EventPhotos({ eventId, photos, onDeleted }: EventPhotosProps) {
  if (photos.length === 0) {
    return <p className="lead events-empty">{TEXT.event.none}</p>;
  }

  return (
    <>
      <h2 className="photo-count">
        {photos.length === 1
          ? TEXT.event.countOne
          : TEXT.event.countMany(photos.length)}
      </h2>
      <ul className="grid">
        {photos.map((photo, index) => (
          <li key={photo.id} className="event-photo">
            <PhotoTile photo={photo} position={index + 1} />
            <DeleteButton
              eventId={eventId}
              photoId={photo.id}
              position={index + 1}
              onDeleted={onDeleted}
            />
          </li>
        ))}
      </ul>
    </>
  );
}
