import type { RefObject } from "react";
import { useLocale } from "../../../core/i18n/LocaleProvider";
import { ErrorNotice, Loading } from "../../../shared/ui/Feedback";
import { Pagination } from "../../../shared/ui/Pagination";
import type { AppErrorLog, Paged } from "../domain/models";
import { explainError, formatErrorTitle } from "./error-summary";

interface Props {
  sectionRef: RefObject<HTMLElement | null>;
  errors: { data: Paged<AppErrorLog> | null; loading: boolean; error: unknown };
  errorPage: number;
  setErrorPage: (page: number) => void;
  selectedUserId: string;
  onClearUser: () => void;
}

export function ErrorLogsPanel({
  sectionRef, errors, errorPage, setErrorPage, selectedUserId, onClearUser,
}: Props) {
  const { t, locale, date, number } = useLocale();
  return (
    <section className="panel" ref={sectionRef}>
      <div className="panel-heading">
        <div>
          <h2 className="monitor-title">{t("errorLogs")}</h2>
          {selectedUserId && (
            <p className="muted">{t("filteredByUser")}: <code>{selectedUserId}</code></p>
          )}
        </div>
        {selectedUserId && (
          <button className="secondary" onClick={onClearUser}>{t("clearFilter")}</button>
        )}
      </div>
      <ErrorNotice error={errors.error} />
      {errors.loading ? <Loading /> : !errors.error && errors.data && (
        <>
          <div className="monitor-controls">
            {errors.data.items.map((row) => (
              <details className="error-detail" key={row.id}>
                <summary>
                  <span className="monitor-error">{formatErrorTitle(row)}</span>{" "}
                  · {row.userFullName || row.userEmail || row.userId} · {date(row.createdAt)}
                  <div className="muted">{explainError(row, locale)}</div>
                </summary>
                <dl>
                  <dt>{t("user")}</dt>
                  <dd>
                    {row.userFullName || row.userEmail
                      ? `${row.userFullName ?? ""} (${row.userEmail ?? ""})`
                      : row.userId}
                  </dd>
                  <dt>{t("endpoint")}</dt>
                  <dd dir="ltr">
                    {row.route ? `${row.method ?? ""} ${row.route} (${row.status ?? "—"})` : "—"}
                  </dd>
                  <dt>{t("latency")}</dt>
                  <dd>{row.durationMs != null ? `${number(row.durationMs)} ms` : "—"}</dd>
                  <dt>{t("requestId")}</dt>
                  <dd>{row.requestId ?? "—"}</dd>
                  <dt>{t("sessionId")}</dt>
                  <dd>{row.sessionId}</dd>
                </dl>
                <pre dir="ltr">{row.stack || row.message}</pre>
              </details>
            ))}
            {!errors.data.items.length && <p className="empty">{t("noLogs")}</p>}
          </div>
          <Pagination page={errorPage} hasNext={errors.data.hasNext} onPage={setErrorPage} />
        </>
      )}
    </section>
  );
}
