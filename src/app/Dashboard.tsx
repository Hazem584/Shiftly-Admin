import type { Session } from "@supabase/supabase-js";
import { RefreshCw } from "lucide-react";
import { AdminAccessProvider } from "../core/auth/admin-access";
import { useLocale } from "../core/i18n/LocaleProvider";
import { AlertsProvider } from "../features/alerts/presentation/AlertsProvider";
import { ErrorNotice, Loading } from "../shared/ui/Feedback";
import { DashboardContent } from "./DashboardContent";
import { Sidebar } from "./layout/Sidebar";
import { Topbar } from "./layout/Topbar";
import { useDashboardState } from "./useDashboardState";

export function Dashboard({ session }: { session: Session }) {
  const { t } = useLocale();
  const s = useDashboardState();
  return (
    <AdminAccessProvider access={s.access}>
      <AlertsProvider
        key={session.user.id}
        refresh={s.refresh}
        onOpen={s.openAlerts}
      >
        <div className="shell">
          <Sidebar
            page={s.page}
            open={s.mobile}
            email={session.user.email}
            onNavigate={s.navigate}
          />
          {s.mobile && (
            <button
              className="scrim"
              aria-label={t("close")}
              onClick={() => s.setMobile(false)}
            />
          )}
          <div className="main">
            <Topbar page={s.page} onMenu={() => s.setMobile((n) => !n)} />
            <main className="content">
              <div className="page-heading">
                <div>
                  <span className="eyebrow">SHIFTLY / PLATFORM CONTROL</span>
                  <h1>{t(s.page === "overview" ? "overviewTitle" : s.page)}</h1>
                  <p className="muted">
                    {t(
                      s.page === "overview"
                        ? "overviewSubtitle"
                        : "sectionSubtitle",
                    )}
                  </p>
                </div>
                {s.page !== "settings" && s.page !== "releases" && (
                  <button className="secondary" onClick={s.reload}>
                    <RefreshCw size={16} />
                    {t("refresh")}
                  </button>
                )}
              </div>
              <ErrorNotice error={s.authorization.error} />
              {s.authorized && s.allowed.length === 0 && (
                <p role="alert">{t("noAdminSections")}</p>
              )}
              {s.authorization.loading && !s.authorized && <Loading />}
              {s.authorized && s.allowed.length > 0 && (
                <DashboardContent
                  page={s.page}
                  refresh={s.refresh}
                  alertId={s.alertId}
                  monitorUserId={s.monitorUserId}
                  onNavigate={s.navigate}
                  onReload={s.reload}
                  onClearAlert={() => s.setAlertId(undefined)}
                  onOpenUserSessions={s.openUserSessions}
                />
              )}
              <footer>
                Shiftly Control
                <span>
                  {t("adminAccess")} · {t("cairoTime")}
                </span>
              </footer>
            </main>
          </div>
        </div>
      </AlertsProvider>
    </AdminAccessProvider>
  );
}
