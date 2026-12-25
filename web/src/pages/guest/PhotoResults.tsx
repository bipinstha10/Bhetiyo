import { useEffect, useRef, useState } from "react";
import type { FoundPhoto } from "../../api/guest.ts";
import { TEXT } from "../../text.ts";

interface PhotoTileProps {
  photo: FoundPhoto;
  position: number;
  count: number;
  onOpen: () => void;
}

function PhotoTile({ photo, position, count, onOpen }: PhotoTileProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return <p className="tile tile-gone">{TEXT.guest.photoGone}</p>;
  }

  return (
    <button
      type="button"
      className="tile"
      aria-label={TEXT.guest.openPhoto(position, count)}
      onClick={onOpen}
    >
      <img
        src={photo.previewUrl}
        alt=""
        loading="lazy"
        onError={() => setFailed(true)}
      />
    </button>
  );
}

interface PhotoViewerProps {
  photo: FoundPhoto;
  position: number;
  onClose: () => void;
}

function PhotoViewer({ photo, position, onClose }: PhotoViewerProps) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  return (
    <dialog
      ref={dialog}
      className="viewer"
      aria-label={TEXT.guest.photoAlt(position)}
      onClose={onClose}
    >
      <img src={photo.previewUrl} alt={TEXT.guest.photoAlt(position)} />
      <div className="viewer-actions">
        <a className="button" href={photo.originalUrl} download>
          {TEXT.guest.save}
        </a>
        <button
          type="button"
          className="button-quiet"
          onClick={() => dialog.current?.close()}
        >
          {TEXT.guest.close}
        </button>
      </div>
    </dialog>
  );
}

interface PhotoResultsProps {
  photos: FoundPhoto[];
  onSearchAgain: () => void;
}

export function PhotoResults({ photos, onSearchAgain }: PhotoResultsProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const openPhoto = openIndex === null ? undefined : photos[openIndex];

  // Tells screen readers that the search has finished.
  useEffect(() => {
    heading.current?.focus();
  }, []);

  const title =
    photos.length === 0
      ? TEXT.guest.noneTitle
      : photos.length === 1
        ? TEXT.guest.foundOne
        : TEXT.guest.foundMany(photos.length);

  return (
    <>
      <h1 ref={heading} tabIndex={-1}>
        {title}
      </h1>
      <p className="lead">
        {photos.length === 0 ? TEXT.guest.noneBody : TEXT.guest.linksExpire}
      </p>

      {photos.length > 0 && (
        <ul className="grid">
          {photos.map((photo, index) => (
            <li key={photo.id}>
              <PhotoTile
                photo={photo}
                position={index + 1}
                count={photos.length}
                onOpen={() => setOpenIndex(index)}
              />
            </li>
          ))}
        </ul>
      )}

      <button type="button" className="button" onClick={onSearchAgain}>
        {TEXT.guest.searchAgain}
      </button>

      {openPhoto && openIndex !== null && (
        <PhotoViewer
          key={openPhoto.id}
          photo={openPhoto}
          position={openIndex + 1}
          onClose={() => setOpenIndex(null)}
        />
      )}
    </>
  );
}
