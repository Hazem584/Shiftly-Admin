import { Suspense } from "react";
import { useLocale } from "../core/i18n/LocaleProvider";
import { ErrorNotice, Loading } from "../shared/ui/Feedback";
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

export function DashboardContent({
  page,
  refresh,
  alertId,
  monitorUserId,
  onNavigate,
  onReload,
  onClearAlert,
  onOpenUserSessions,
}: {
  page: PageId;
  refresh: number;
  alertId?: string;
  monitorUserId: string;
  onNavigate: (page: PageId) => void;
  onReload: () => void;
  onClearAlert: () => void;
  onOpenUserSessions: (userId: string) => void;
}) {
  const { t } = useLocale();
  return (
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
          <OverviewPage refresh={refresh} onNavigate={onNavigate} />
        )}
        {page === "users" && (
          <UsersPage refresh={refresh} onChanged={onReload} />
        )}
        {page === "settings" && <SettingsPage onSaved={onReload} />}
        {page === "workspaces" && <WorkspacesPage refresh={refresh} />}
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
        {page === "administrators" && <AdministratorsPage refresh={refresh} />}
        {page === "support" && <SupportPage refresh={refresh} />}
        {page === "alerts" && (
          <AlertsPage
            selectedId={alertId}
            onClearSelected={onClearAlert}
            onUser={onOpenUserSessions}
          />
        )}
      </Suspense>
    </PageLoadBoundary>
  );
}
