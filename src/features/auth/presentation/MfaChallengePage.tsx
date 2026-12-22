import { useState, type FormEvent } from "react";
import { LogOut, RefreshCw, ShieldCheck } from "lucide-react";
import { signOutAdmin } from "../../../core/auth/sign-out";
import { useLocale } from "../../../core/i18n/LocaleProvider";
import { LanguageSwitch } from "../../../core/i18n/LanguageSwitch";
import type { MessageKey } from "../../../core/i18n/messages";
import "./mfa-challenge.css";

export function MfaChallengePage({
  status,
  error,
  busy,
  onVerify,
  onRetry,
}: {
  status: "challenge" | "error";
  error: string | null;
  busy: boolean;
  onVerify: (code: string) => Promise<boolean>;
  onRetry: () => void;
}) {
  const { t } = useLocale();
  const [code, setCode] = useState("");
  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    void onVerify(code);
  }
  return (
    <div className="setup">
      <LanguageSwitch />
      <ShieldCheck size={48} />
      <h1>{t("mfaTitle")}</h1>
      <p>{t(status === "challenge" ? "mfaDescription" : "mfaLoadError")}</p>
      {status === "challenge" ? (
        <form onSubmit={handleSubmit} className="mfa-form">
          <label>
            {t("mfaCodeLabel")}
            <input
              dir="ltr"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              pattern="\d{6}"
              placeholder="000000"
              required
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
            />
          </label>
          {error && <p role="alert" className="error-text">{t(error as MessageKey)}</p>}
          <button type="submit" className="primary" disabled={busy}>
            {t(busy ? "mfaVerifying" : "mfaVerify")}
          </button>
        </form>
      ) : (
        <button type="button" className="primary" onClick={onRetry}>
          <RefreshCw size={16} />
          {t("mfaRetry")}
        </button>
      )}
      <button type="button" className="secondary" disabled={busy} onClick={() => void signOutAdmin()}>
        <LogOut size={16} />
        {t("signOut")}
      </button>
    </div>
  );
}
