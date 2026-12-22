import { useState } from "react";
import { ShieldCheck } from "lucide-react";
import { configured } from "../../../core/auth/supabase-client";
import { useLocale } from "../../../core/i18n/LocaleProvider";
import { LanguageSwitch } from "../../../core/i18n/LanguageSwitch";
import { useMfaGate } from "../application/useMfaGate";
import { useSession } from "../application/useSession";
import { LoginPage } from "./LoginPage";
import { MfaChallengePage } from "./MfaChallengePage";
import { ResetPasswordPage } from "./ResetPasswordPage";
import { Dashboard } from "../../../app/Dashboard";

export function AuthBoundary() {
  const { t } = useLocale();
  const { session, loading, recoveryMode, clearRecovery } = useSession();
  const [resetSuccess, setResetSuccess] = useState(false);
  const mfa = useMfaGate(recoveryMode ? null : session);

  if (!configured)
    return (
      <div className="setup">
        <LanguageSwitch />
        <ShieldCheck size={48} />
        <h1>{t("setupTitle")}</h1>
        <p>{t("setupDescription")}</p>
        <code dir="ltr">
          VITE_API_BASE_URL
          <br />
          VITE_SUPABASE_URL
          <br />
          VITE_SUPABASE_PUBLISHABLE_KEY
        </code>
        <p>{t("setupHelp")}</p>
      </div>
    );
  if (loading) return <div className="setup">{t("restoring")}</div>;
  if (!session) return <LoginPage resetSuccess={resetSuccess} />;
  if (recoveryMode) {
    return (
      <ResetPasswordPage
        onDone={() => {
          clearRecovery();
          setResetSuccess(true);
        }}
        onCancel={clearRecovery}
      />
    );
  }
  if (mfa.status === "checking" || mfa.status === "idle") {
    return <div className="setup">{t("mfaChecking")}</div>;
  }
  if (mfa.status === "challenge" || mfa.status === "error") {
    return (
      <MfaChallengePage
        status={mfa.status}
        error={mfa.error}
        busy={mfa.busy}
        onVerify={mfa.verify}
        onRetry={mfa.retry}
      />
    );
  }
  return <Dashboard key={session.user.id} session={session} />;
}
