import { lazy, Suspense, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { configured } from "../../../core/auth/supabase-client";
import { useLocale } from "../../../core/i18n/LocaleProvider";
import { LanguageSwitch } from "../../../core/i18n/LanguageSwitch";
import { useMfaGate } from "../application/useMfaGate";
import { useSession } from "../application/useSession";

const LoginPage = lazy(() =>
  import("./LoginPage").then((m) => ({ default: m.LoginPage })),
);
const MfaChallengePage = lazy(() =>
  import("./MfaChallengePage").then((m) => ({ default: m.MfaChallengePage })),
);
const ResetPasswordPage = lazy(() =>
  import("./ResetPasswordPage").then((m) => ({ default: m.ResetPasswordPage })),
);
const Dashboard = lazy(() =>
  import("../../../app/Dashboard").then((m) => ({ default: m.Dashboard })),
);

export function AuthBoundary() {
  const { t } = useLocale();
  const { session, loading, recoveryMode, clearRecovery } = useSession();
  const [resetSuccess, setResetSuccess] = useState(false);
  const mfa = useMfaGate(recoveryMode ? null : session);
  const fallback = <div className="setup">{t("restoring")}</div>;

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
  if (loading) return fallback;
  if (!session)
    return (
      <Suspense fallback={fallback}>
        <LoginPage resetSuccess={resetSuccess} />
      </Suspense>
    );
  if (recoveryMode) {
    return (
      <Suspense fallback={fallback}>
        <ResetPasswordPage
          onDone={() => {
            clearRecovery();
            setResetSuccess(true);
          }}
          onCancel={clearRecovery}
        />
      </Suspense>
    );
  }
  if (mfa.status === "checking" || mfa.status === "idle") {
    return <div className="setup">{t("mfaChecking")}</div>;
  }
  if (mfa.status === "challenge" || mfa.status === "error") {
    return (
      <Suspense fallback={fallback}>
        <MfaChallengePage
          status={mfa.status}
          error={mfa.error}
          busy={mfa.busy}
          onVerify={mfa.verify}
          onRetry={mfa.retry}
        />
      </Suspense>
    );
  }
  return (
    <Suspense fallback={fallback}>
      <Dashboard key={session.user.id} session={session} />
    </Suspense>
  );
}
