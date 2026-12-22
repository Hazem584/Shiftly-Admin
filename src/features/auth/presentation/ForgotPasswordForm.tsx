import { ArrowUpLeft, MailCheck } from "lucide-react";
import { useLocale } from "../../../core/i18n/LocaleProvider";
import { useForgotPassword } from "../application/useForgotPassword";

export function ForgotPasswordForm({
  initialEmail,
  onBack,
}: {
  initialEmail?: string;
  onBack: () => void;
}) {
  const { t } = useLocale();
  const { email, setEmail, busy, sent, error, submit } =
    useForgotPassword(initialEmail);

  return (
    <form onSubmit={submit}>
      <div className="icon-box">
        <MailCheck />
      </div>
      <h2>{t(sent ? "forgotSentTitle" : "forgotTitle")}</h2>
      <p className="muted">
        {t(sent ? "forgotSentDescription" : "forgotDescription")}
      </p>
      {sent ? (
        <p role="status" className="login-success" dir="ltr">
          {email.trim()}
        </p>
      ) : (
        <>
          <label>
            {t("email")}
            <input
              type="email"
              dir="ltr"
              autoComplete="username"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
          {error && (
            <p role="alert" className="error">
              {t("forgotError")}
            </p>
          )}
          <button className="primary wide" disabled={busy}>
            {t(busy ? "sendingResetLink" : "sendResetLink")}
            <ArrowUpLeft className="directional" size={18} />
          </button>
        </>
      )}
      <button
        type="button"
        className="link-button centered"
        disabled={busy}
        onClick={onBack}
      >
        {t("backToSignIn")}
      </button>
    </form>
  );
}
