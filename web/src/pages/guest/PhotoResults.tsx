import { useEffect, useRef, useState } from "react";
import type { FoundPhoto } from "../../api/guest.ts";
import { Modal } from "../../components/Modal.tsx";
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
  return (
    <Modal
      title={TEXT.guest.photoAlt(position)}
      showHeader={false}
      className="photo-modal"
      onClose={onClose}
    >
      <img src={photo.previewUrl} alt={TEXT.guest.photoAlt(position)} />
      <div className="photo-actions">
        <a className="button" href={photo.originalUrl} download>
          {TEXT.guest.save}
        </a>
        <button type="button" className="button-quiet" onClick={onClose}>
          {TEXT.guest.close}
        </button>
      </div>
    </Modal>
  );
}

export function PhotoResults({ photos }: { photos: FoundPhoto[] }) {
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
