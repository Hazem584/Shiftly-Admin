import { useCallback, useEffect, useRef, useState } from "react";
import { useAdminRepository } from "../../../app/ServicesProvider";
import { useLocale } from "../../../core/i18n/LocaleProvider";
import { ADMIN_AUTO_REFRESH_MS } from "../../../shared/constants/refresh";
import { useResource } from "../../../shared/hooks/useResource";
import { ErrorNotice, Loading } from "../../../shared/ui/Feedback";
import { Pagination } from "../../../shared/ui/Pagination";
import { ErrorLogsPanel } from "./ErrorLogsPanel";
import { MonitoringFilter } from "./MonitoringFilter";
import "./monitoring.css";

export function SessionsPage({
  refresh,
  initialUserId = "",
}: {
  refresh: number;
  initialUserId?: string;
}) {
  const repository = useAdminRepository();
  const { t, date, number } = useLocale();
  const [userId, setUserId] = useState(initialUserId);
  const [page, setPage] = useState(1);
  const [errorPage, setErrorPage] = useState(1);
  const [tick, setTick] = useState(0);
  const errorsRef = useRef<HTMLElement>(null);
  const scrollToErrors = () =>
    setTimeout(() => errorsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);

  useEffect(() => {
    const timer = setInterval(() => setTick((n) => n + 1), ADMIN_AUTO_REFRESH_MS);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    if (initialUserId) scrollToErrors();
  }, [initialUserId]);

  const sessions = useResource(
    useCallback((s) => repository.sessions({ page, userId }, s), [repository, page, userId]),
    true,
    `${refresh}:${tick}`,
  );
  const errors = useResource(
    useCallback((s) => repository.errors({ page: errorPage, userId }, s), [repository, errorPage, userId]),
    true,
    `${refresh}:${tick}`,
  );
  function filter(value: string, scroll = false) {
    setUserId(value);
    setPage(1);
    setErrorPage(1);
    if (scroll) scrollToErrors();
  }
  return (
    <div className="monitoring-page">
      <p className="muted">{t("sessionNote")}</p>
      <section className="panel monitor-controls">
        <MonitoringFilter key={userId} value={userId} onChange={(v) => filter(v)} />
      </section>
      <section className="panel">
        <ErrorNotice error={sessions.error} />
        {sessions.loading ? <Loading /> : !sessions.error && sessions.data && (
          <>
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>{t("user")}</th><th>{t("status")}</th><th>{t("platform")}</th>
                    <th>{t("appVersion")}</th><th>{t("appState")}</th><th>{t("lastActivity")}</th>
                    <th>{t("errorCount")}</th><th>{t("actions")}</th>
                  </tr>
                </thead>
                <tbody>
                  {sessions.data.items.map((row) => (
                    <tr key={row.id}>
                      <td><strong>{row.fullName || row.email || row.userId}</strong><small className="monitor-id">{row.userId}</small></td>
                      <td><span className={row.online ? "monitor-online" : "muted"}>{t(row.online ? "onlineNow" : "offlineNow")}</span></td>
                      <td>{row.platform}</td><td>{row.version}+{row.build}</td><td>{row.state}</td>
                      <td>{date(row.lastSeenAt)}</td><td>{number(row.errorCount)}</td>
                      <td><button className="secondary" onClick={() => filter(row.userId, true)}>{t("viewUserLogs")}</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!sessions.data.items.length && <p className="empty">{t("noLogs")}</p>}
            </div>
            <Pagination page={page} hasNext={sessions.data.hasNext} onPage={setPage} />
          </>
        )}
      </section>
      <ErrorLogsPanel
        sectionRef={errorsRef}
        errors={errors}
        errorPage={errorPage}
        setErrorPage={setErrorPage}
        selectedUserId={userId}
        onClearUser={() => filter("")}
      />
    </div>
  );
}
