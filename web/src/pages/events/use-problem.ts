import { useCallback, useState } from "react";
import { useNavigate } from "react-router";
import { ApiError, toMessage } from "../../api/client.ts";
import { HTTP_STATUS } from "../../api/http.constants.ts";
import { LOGIN_ROUTE } from "../../routes.constants.ts";

export function isLoggedOut(error: unknown): boolean {
  return (
    error instanceof ApiError && error.status === HTTP_STATUS.unauthorized
  );
}

export function useProblem() {
  const navigate = useNavigate();
  const [problem, setProblem] = useState<string | null>(null);

  const clearProblem = useCallback(() => setProblem(null), []);

  const handleError = useCallback(
    (error: unknown) => {
      if (isLoggedOut(error)) {
        navigate(LOGIN_ROUTE, { replace: true });

        return;
      }

      setProblem(toMessage(error));
    },
    [navigate],
  );

  return { problem, clearProblem, handleError };
}
