import { ApiError } from "../core/data/http-client";
import { AdminAccessProvider } from "../core/auth/admin-access";
import { readDashboardUrl, writeDashboardUrl } from "./dashboard-url";
import { AlertsProvider } from "../features/alerts/presentation/AlertsProvider";
import { navigation } from "./navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { RefreshCw } from "lucide-react";
import { useLocale } from "../core/i18n/LocaleProvider";
import { useAdminRepository } from "./ServicesProvider";
import { useResource } from "../shared/hooks/useResource";
import { ADMIN_AUTO_REFRESH_MS } from "../shared/constants/refresh";
import { ErrorNotice, Loading } from "../shared/ui/Feedback";
import { Sidebar } from "./layout/Sidebar";
import { Topbar } from "./layout/Topbar";
import type { PageId } from "./navigation";
import {
  OverviewPage,
  UsersPage,
  SettingsPage,
  WorkspacesPage,
  AuditPage,
  RequestsPage,
  SessionsPage,
  ReleasesPage,
  AdministratorsPage,
  AlertsPage,
  SupportPage,
} from "./pages";
import { PageLoadBoundary } from "./PageLoadBoundary";
export function Dashboard({ session }: { session: Session }) {
  const repository = useAdminRepository();
  const { t } = useLocale();
  const initialRoute = readDashboardUrl();
  const [requestedPage, setPage] = useState<PageId>(initialRoute.page);
  const [mobile, setMobile] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const authorization = useResource(
    useCallback((signal) => repository.authorize(signal), [repository]),
    true,
    refresh,
  );
  const authError = authorization.error;
  const authDenied =
    authError instanceof ApiError &&
    (authError.status === 401 || authError.status === 403);
  const authorized = authorization.data != null && !authDenied;
  const access = authorized ? authorization.data : null;
  const allowed = navigation.filter((item) =>
    access?.permissions?.includes(item.permission),
  );
  const page = allowed.some((item) => item.id === requestedPage)
    ? requestedPage
    : (allowed[0]?.id ?? "overview");
  const [alertId, setAlertId] = useState<string | undefined>(initialRoute.alertId);
  const [monitorUserId, setMonitorUserId] = useState(initialRoute.userId);
  const openAlerts = useCallback((id?: string) => {
    setAlertId(id);
    setPage("alerts");
  }, []);

  useEffect(() => {
    const sync = () => {
      const next = readDashboardUrl();
      setPage(next.page);
      setAlertId(next.alertId);
      setMonitorUserId(next.userId);
    };
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  useEffect(() => {
    writeDashboardUrl({ page, alertId, userId: monitorUserId });
  }, [page, alertId, monitorUserId]);

  useEffect(() => {
    const timer = setInterval(
      () => setRefresh((n) => n + 1),
      ADMIN_AUTO_REFRESH_MS,
    );
    return () => clearInterval(timer);
  }, []);
  function navigate(next: PageId) {
    if (next !== "sessions") setMonitorUserId("");
    if (next !== "alerts") setAlertId(undefined);
    setPage(next);
    setMobile(false);
  }
  function reload() {
    setRefresh((n) => n + 1);
    if (!authorized) authorization.refresh();
  }
  return (
    <AdminAccessProvider access={access}>
      <AlertsProvider key={session.user.id} refresh={refresh} onOpen={openAlerts}>
        <div className="shell">
          <Sidebar
            page={page}
            open={mobile}
            email={session.user.email}
            onNavigate={navigate}
          />
          {mobile && (
            <button
              className="scrim"
              aria-label={t("close")}
              onClick={() => setMobile(false)}
            />
          )}
          <div className="main">
            <Topbar page={page} onMenu={() => setMobile((n) => !n)} />
            <main className="content">
              <div className="page-heading">
                <div>
                  <span className="eyebrow">SHIFTLY / PLATFORM CONTROL</span>
                  <h1>{t(page === "overview" ? "overviewTitle" : page)}</h1>
                  <p className="muted">
                    {t(
                      page === "overview"
                        ? "overviewSubtitle"
                        : "sectionSubtitle",
                    )}
                  </p>
                </div>
                {page !== "settings" && page !== "releases" && (
                  <button className="secondary" onClick={reload}>
                    <RefreshCw size={16} />
                    {t("refresh")}
                  </button>
                )}
              </div>
              <ErrorNotice error={authorization.error} />
              {authorized && allowed.length === 0 && (
                <p role="alert">{t("noAdminSections")}</p>
              )}
              {authorization.loading && !authorized && <Loading />}
              {authorized && allowed.length > 0 && (
                <PageLoadBoundary
                  key={page}
                  fallback={
                    <div>
                      <ErrorNotice error={true} />
                      <button
                        className="secondary"
                        onClick={() => window.location.reload()}
                      >
                        {t("retry")}
                      </button>
                    </div>
                  }
                >
                  <Suspense fallback={<Loading />}>
                    {page === "overview" && (
                      <OverviewPage refresh={refresh} onNavigate={navigate} />
                    )}
                    {page === "users" && (
                      <UsersPage refresh={refresh} onChanged={reload} />
                    )}
                    {page === "settings" && <SettingsPage onSaved={reload} />}
                    {page === "workspaces" && (
                      <WorkspacesPage refresh={refresh} />
                    )}
                    {page === "audit" && <AuditPage refresh={refresh} />}
                    {page === "requests" && <RequestsPage refresh={refresh} />}
                    {page === "sessions" && (
                      <SessionsPage
                        key={monitorUserId}
                        initialUserId={monitorUserId}
                        refresh={refresh}
                      />
                    )}
                    {page === "releases" && <ReleasesPage />}
                    {page === "administrators" && (
                      <AdministratorsPage refresh={refresh} />
                    )}
                    {page === "support" && <SupportPage refresh={refresh} />}
                    {page === "alerts" && (
                      <AlertsPage
                        selectedId={alertId}
                        onClearSelected={() => setAlertId(undefined)}
                        onUser={(id) => {
                          setMonitorUserId(id);
                          setPage("sessions");
                          setMobile(false);
                        }}
                      />
                    )}
                  </Suspense>
                </PageLoadBoundary>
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
