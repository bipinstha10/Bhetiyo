import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { logIn, signUp } from "../../api/auth.ts";
import { ApiError, toMessage } from "../../api/client.ts";
import { HTTP_STATUS } from "../../api/http.constants.ts";
import { Layout } from "../../components/Layout.tsx";
import { EVENTS_ROUTE, LOGIN_ROUTE, SIGNUP_ROUTE } from "../../routes.constants.ts";
import { TEXT } from "../../text.ts";
import { EMAIL_MAX_LENGTH, PASSWORD_MIN_LENGTH } from "./auth.constants.ts";

const MODES = {
  login: {
    text: TEXT.login,
    submit: logIn,
    otherRoute: SIGNUP_ROUTE,
    passwordHint: "current-password",
    passwordMinLength: undefined,
  },
  signup: {
    text: TEXT.signup,
    submit: signUp,
    otherRoute: LOGIN_ROUTE,
    passwordHint: "new-password",
    passwordMinLength: PASSWORD_MIN_LENGTH,
  },
} as const;

function toProblem(error: unknown): string {
  if (error instanceof ApiError && error.status === HTTP_STATUS.badRequest) {
    return TEXT.auth.invalidDetails;
  }

  return toMessage(error);
}

export function AuthPage({ mode }: { mode: keyof typeof MODES }) {
  const { text, submit, otherRoute, passwordHint, passwordMinLength } =
    MODES[mode];
  const navigate = useNavigate();
  const [sending, setSending] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    setSending(true);
    setProblem(null);

    try {
      await submit({
        email: String(fields.get("email")),
        password: String(fields.get("password")),
      });
      navigate(EVENTS_ROUTE, { replace: true });
    } catch (error) {
      setProblem(toProblem(error));
      setSending(false);
    }
  }

  return (
    <Layout>
      <div className="auth">
        <h1>{text.heading}</h1>
        <p className="lead">{text.intro}</p>

        {problem && (
          <p className="problem" role="alert">
            {problem}
          </p>
        )}

        <form onSubmit={handleSubmit}>
          <label className="field">
            <span>{TEXT.auth.email}</span>
            <input
              type="email"
              name="email"
              autoComplete="username"
              maxLength={EMAIL_MAX_LENGTH}
              required
            />
          </label>

          <label className="field">
            <span>{TEXT.auth.password}</span>
            <input
              type="password"
              name="password"
              autoComplete={passwordHint}
              minLength={passwordMinLength}
              aria-describedby={passwordMinLength ? "password-rule" : undefined}
              required
            />
          </label>

          {passwordMinLength && (
            <p className="note field-note" id="password-rule">
              {TEXT.auth.passwordRule(passwordMinLength)}
            </p>
          )}

          <button type="submit" className="button" disabled={sending}>
            {sending ? text.sending : text.submit}
          </button>
        </form>

        <Link className="button-quiet" to={otherRoute}>
          {text.other}
        </Link>
      </div>
    </Layout>
  );
}
