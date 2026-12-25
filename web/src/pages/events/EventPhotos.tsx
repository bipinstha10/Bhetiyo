import { useState } from "react";
import type { EventPhoto } from "../../api/photos.ts";
import { TEXT } from "../../text.ts";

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

export function EventPhotos({ photos }: { photos: EventPhoto[] }) {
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
          <li key={photo.id}>
            <PhotoTile photo={photo} position={index + 1} />
          </li>
        ))}
      </ul>
    </>
  );
}
