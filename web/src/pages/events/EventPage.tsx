import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router";
import { getCurrentUser, type User } from "../../api/auth.ts";
import { getEvent, type OwnedEvent } from "../../api/events.ts";
import {
  keepPreviewUrls,
  listPhotos,
  type EventPhoto,
} from "../../api/photos.ts";
import { DashboardLayout } from "../../components/DashboardLayout.tsx";
import { LoadingScreen } from "../../components/LoadingScreen.tsx";
import { formatDate } from "../../format-date.ts";
import { TEXT } from "../../text.ts";
import { DeleteEvent } from "./DeleteEvent.tsx";
import { EditEvent } from "./EditEvent.tsx";
import { EventPhotos } from "./EventPhotos.tsx";
import { PHOTO_REFRESH_MS } from "./events.constants.ts";
import { GuestLink } from "./GuestLink.tsx";
import { PhotoUpload } from "./PhotoUpload.tsx";
import { useLogOut } from "./use-log-out.ts";
import { isLoggedOut, useProblem } from "./use-problem.ts";

export function EventPage() {
  const { eventId = "" } = useParams();
  const { problem, clearProblem, handleError } = useProblem();
  const handleLogOut = useLogOut(handleError);
  const [user, setUser] = useState<User | null>(null);
  const [event, setEvent] = useState<OwnedEvent | null>(null);
  const [photos, setPhotos] = useState<EventPhoto[]>([]);
  // A refresh that started before a deletion must not bring the photo back.
  const deletedIds = useRef(new Set<string>());
  const [loadCount, setLoadCount] = useState(0);
  const processing = photos.some((photo) => photo.status === "processing");

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    Promise.all([
      getCurrentUser(signal),
      getEvent(eventId, signal),
      listPhotos(eventId, signal),
    ]).then(
      ([loadedUser, loadedEvent, loadedPhotos]) => {
        setUser(loadedUser);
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
    <DashboardLayout email={user?.email} onLogOut={handleLogOut}>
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
            <div className="event-actions">
              <EditEvent event={event} onSaved={setEvent} />
              <DeleteEvent event={event} />
            </div>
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
        </>
      )}
    </DashboardLayout>
  );
}
