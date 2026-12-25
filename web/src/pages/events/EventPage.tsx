import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router";
import { getEvent, type OwnedEvent } from "../../api/events.ts";
import {
  keepPreviewUrls,
  listPhotos,
  type EventPhoto,
} from "../../api/photos.ts";
import { Layout } from "../../components/Layout.tsx";
import { LoadingScreen } from "../../components/LoadingScreen.tsx";
import { formatDate } from "../../format-date.ts";
import { EVENTS_ROUTE } from "../../routes.constants.ts";
import { TEXT } from "../../text.ts";
import { DeleteEvent } from "./DeleteEvent.tsx";
import { EditEvent } from "./EditEvent.tsx";
import { EventPhotos } from "./EventPhotos.tsx";
import { PHOTO_REFRESH_MS } from "./events.constants.ts";
import { GuestLink } from "./GuestLink.tsx";
import { PhotoUpload } from "./PhotoUpload.tsx";
import { isLoggedOut, useProblem } from "./use-problem.ts";

export function EventPage() {
  const { eventId = "" } = useParams();
  const { problem, clearProblem, handleError } = useProblem();
  const [event, setEvent] = useState<OwnedEvent | null>(null);
  const [photos, setPhotos] = useState<EventPhoto[]>([]);
  // A refresh that started before a deletion must not bring the photo back.
  const deletedIds = useRef(new Set<string>());
  const [loadCount, setLoadCount] = useState(0);
  const processing = photos.some((photo) => photo.status === "processing");

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    Promise.all([getEvent(eventId, signal), listPhotos(eventId, signal)]).then(
      ([loadedEvent, loadedPhotos]) => {
        setEvent(loadedEvent);
        setPhotos(loadedPhotos);
      },
      (error) => {
        if (!signal.aborted) {
          handleError(error);
        }
      },
    );

    return () => controller.abort();
  }, [eventId, handleError, loadCount]);

  useEffect(() => {
    if (!processing) {
      return;
    }

    const controller = new AbortController();
    const { signal } = controller;

    async function refresh() {
      try {
        const latest = await listPhotos(eventId, signal);

        if (!signal.aborted) {
          const remaining = latest.filter(
            ({ id }) => !deletedIds.current.has(id),
          );
          setPhotos((current) => keepPreviewUrls(current, remaining));
        }
      } catch (error) {
        // A dropped connection fixes itself on a later try.
        if (!signal.aborted && isLoggedOut(error)) {
          handleError(error);
        }
      }
    }

    const timer = setInterval(refresh, PHOTO_REFRESH_MS);

    return () => {
      clearInterval(timer);
      controller.abort();
    };
  }, [eventId, handleError, processing]);

  function addPhoto(photo: EventPhoto) {
    setPhotos((current) => [
      photo,
      ...current.filter(({ id }) => id !== photo.id),
    ]);
  }

  function removePhoto(photoId: string) {
    deletedIds.current.add(photoId);
    setPhotos((current) => current.filter(({ id }) => id !== photoId));
  }

  function retry() {
    clearProblem();
    setLoadCount((count) => count + 1);
  }

  return (
    <Layout width="wide" logoRoute={EVENTS_ROUTE}>
      <Link className="back" to={EVENTS_ROUTE}>
        {TEXT.event.back}
      </Link>

      {problem && (
        <>
          <p className="problem" role="alert">
            {problem}
          </p>
          <button type="button" className="button" onClick={retry}>
            {TEXT.tryAgain}
          </button>
        </>
      )}

      {!event && !problem && (
        <LoadingScreen>
          <p className="lead">{TEXT.event.loading}</p>
        </LoadingScreen>
      )}

      {event && (
        <>
          <div className="event-header">
            <div>
              <h1>{event.name}</h1>
              <p className="lead">{formatDate(event.date)}</p>
            </div>
            <EditEvent event={event} onSaved={setEvent} />
          </div>
          <div className="event-layout">
            <div className="event-upload">
              <PhotoUpload
                eventId={eventId}
                onUploaded={addPhoto}
                onLoggedOut={handleError}
              />
            </div>
            <GuestLink
              event={event}
              onReplaced={(guestToken) => setEvent({ ...event, guestToken })}
            />
            <div className="event-photos">
              <EventPhotos
                eventId={eventId}
                photos={photos}
                onDeleted={removePhoto}
              />
            </div>
          </div>
          <DeleteEvent event={event} />
        </>
      )}
    </Layout>
  );
}
