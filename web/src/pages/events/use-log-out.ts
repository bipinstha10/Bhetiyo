import { useCallback } from "react";
import { useNavigate } from "react-router";
import { logOut } from "../../api/auth.ts";
import { LOGIN_ROUTE } from "../../routes.constants.ts";

export function useLogOut(onError: (error: unknown) => void) {
  const navigate = useNavigate();

  return useCallback(async () => {
    try {
      await logOut();
      navigate(LOGIN_ROUTE, { replace: true });
    } catch (error) {
      onError(error);
    }
  }, [navigate, onError]);
}
