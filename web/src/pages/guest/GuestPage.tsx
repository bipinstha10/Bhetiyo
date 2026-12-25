import { useEffect, useState } from "react";
import { useParams } from "react-router";
import { toMessage } from "../../api/client.ts";
import {
  getGuestEvent,
  searchWithConsent,
  type FoundPhoto,
  type GuestEvent,
} from "../../api/guest.ts";
import { Layout } from "../../components/Layout.tsx";
import { LoadingScreen } from "../../components/LoadingScreen.tsx";
import { formatDate } from "../../format-date.ts";
import { shrinkSelfie } from "../../images/shrink-selfie.ts";
import { TEXT } from "../../text.ts";
import { PhotoResults } from "./PhotoResults.tsx";
import { SelfieForm } from "./SelfieForm.tsx";

type EventState =
  | { step: "loading" }
  | { step: "failed"; message: string }
  | { step: "ready"; event: GuestEvent };

type SearchState =
  | { step: "form"; problem: string | null }
  | { step: "searching" }
  | { step: "done"; photos: FoundPhoto[] };

const EMPTY_FORM: SearchState = { step: "form", problem: null };

function useGuestEvent(guestToken: string) {
  const [state, setState] = useState<EventState>({ step: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setState({ step: "loading" });

    getGuestEvent(guestToken, controller.signal).then(
      (event) => setState({ step: "ready", event }),
      (error) => {
        if (!controller.signal.aborted) {
          setState({ step: "failed", message: toMessage(error) });
        }
      },
    );

    return () => controller.abort();
  }, [guestToken, attempt]);

  return { state, retry: () => setAttempt((count) => count + 1) };
}

export function GuestPage() {
  const { guestToken = "" } = useParams();
  const { state, retry } = useGuestEvent(guestToken);
  const [search, setSearch] = useState<SearchState>(EMPTY_FORM);
  const [agreed, setAgreed] = useState(false);

  // The next search may be for someone else, so they must agree themselves.
  function startAgain() {
    setAgreed(false);
    setSearch(EMPTY_FORM);
  }

  async function handleSelfie(selfie: File) {
    setSearch({ step: "searching" });

    try {
      const photos = await searchWithConsent(
        guestToken,
        await shrinkSelfie(selfie),
      );
      setSearch({ step: "done", photos });
    } catch (error) {
      setSearch({ step: "form", problem: toMessage(error) });
    }
  }

  if (state.step === "loading") {
    return (
      <Layout>
        <LoadingScreen>
          <p className="lead">{TEXT.guest.loading}</p>
        </LoadingScreen>
      </Layout>
    );
  }

  if (state.step === "failed") {
    return (
      <Layout>
        <h1>{TEXT.guest.linkProblem}</h1>
        <p className="lead" role="alert">
          {state.message}
        </p>
        <button type="button" className="button" onClick={retry}>
          {TEXT.tryAgain}
        </button>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="event">
        <p>
          <strong>{state.event.name}</strong>
          <span>{formatDate(state.event.date)}</span>
        </p>
        {search.step === "done" && (
          <button type="button" className="button" onClick={startAgain}>
            {TEXT.guest.searchAgain}
          </button>
        )}
      </div>

      {search.step === "form" && (
        <SelfieForm
          agreed={agreed}
          problem={search.problem}
          onAgree={setAgreed}
          onSelfie={handleSelfie}
        />
      )}

      {search.step === "searching" && (
        <LoadingScreen>
          <h1>{TEXT.guest.searching}</h1>
          <p className="lead">{TEXT.guest.searchingHint}</p>
        </LoadingScreen>
      )}

      {search.step === "done" && (
        <PhotoResults photos={search.photos} />
      )}
    </Layout>
  );
}
