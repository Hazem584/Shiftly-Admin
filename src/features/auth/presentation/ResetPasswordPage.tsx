import { KeyRound, LogOut } from "lucide-react";
import { signOutAdmin } from "../../../core/auth/sign-out";
import { LanguageSwitch } from "../../../core/i18n/LanguageSwitch";
import { useLocale } from "../../../core/i18n/LocaleProvider";
import { useResetPassword } from "../application/useResetPassword";

export function ResetPasswordPage({
  onDone,
  onCancel,
}: {
  onDone: () => void;
  onCancel: () => void;
}) {
  const { t } = useLocale();
  const { password, setPassword, confirm, setConfirm, busy, errorKey, submit } =
    useResetPassword(onDone);

  async function handleCancel() {
    await signOutAdmin();
    onCancel();
  }

  return (
    <div className="setup">
      <LanguageSwitch />
      <KeyRound size={48} />
      <h1>{t("resetTitle")}</h1>
      <p>{t("resetDescription")}</p>
      <form onSubmit={submit} className="login-form">
        <label>
          {t("newPassword")}
          <input
            type="password"
            dir="ltr"
            autoComplete="new-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        <label>
          {t("confirmPassword")}
          <input
            type="password"
            dir="ltr"
            autoComplete="new-password"
            required
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
          />
        </label>
        {errorKey && (
          <p role="alert" className="error-text">
            {t(errorKey)}
          </p>
        )}
        <button type="submit" className="primary" disabled={busy}>
          {t(busy ? "updatingPassword" : "updatePassword")}
        </button>
      </form>
      <button
        type="button"
        className="secondary"
        disabled={busy}
        onClick={() => void handleCancel()}
      >
        <LogOut size={16} />
        {t("cancelReset")}
      </button>
    </div>
  );
}
