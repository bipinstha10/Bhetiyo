import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { getCurrentUser, logOut, type User } from "../../api/auth.ts";
import { ApiError, toMessage } from "../../api/client.ts";
import { HTTP_STATUS } from "../../api/http.constants.ts";
import { Layout } from "../../components/Layout.tsx";
import { LOGIN_ROUTE } from "../../routes.constants.ts";
import { TEXT } from "../../text.ts";

export function EventsPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    getCurrentUser(controller.signal).then(setUser, (error) => {
      if (controller.signal.aborted) {
        return;
      }

      if (
        error instanceof ApiError &&
        error.status === HTTP_STATUS.unauthorized
      ) {
        navigate(LOGIN_ROUTE, { replace: true });

        return;
      }

      setProblem(toMessage(error));
    });

    return () => controller.abort();
  }, [navigate]);

  async function handleLogOut() {
    setProblem(null);

    try {
      await logOut();
      navigate(LOGIN_ROUTE, { replace: true });
    } catch (error) {
      setProblem(toMessage(error));
    }
  }

  return (
    <Layout>
      <h1>{TEXT.events.heading}</h1>

      {problem && (
        <p className="problem" role="alert">
          {problem}
        </p>
      )}

      {user && (
        <>
          <p className="lead">{TEXT.events.loggedInAs(user.email)}</p>
          <button type="button" className="button-quiet" onClick={handleLogOut}>
            {TEXT.events.logOut}
          </button>
        </>
      )}
    </Layout>
  );
}
