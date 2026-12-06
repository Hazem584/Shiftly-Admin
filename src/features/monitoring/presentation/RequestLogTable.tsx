import { useLocale } from "../../../core/i18n/LocaleProvider";
import { Pagination } from "../../../shared/ui/Pagination";
import type { RequestLog } from "../domain/models";

interface Props {
  items: RequestLog[];
  page: number;
  hasNext: boolean;
  onPage: (page: number) => void;
}

export function RequestLogTable({ items, page, hasNext, onPage }: Props) {
  const { t, number, date } = useLocale();
  return (
    <section className="panel">
      <h2 className="monitor-title">{t("requestLog")}</h2>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>{t("time")}</th>
              <th>{t("method")}</th>
              <th>{t("route")}</th>
              <th>{t("status")}</th>
              <th>{t("latency")}</th>
              <th>{t("requestId")}</th>
              <th>{t("user")}</th>
            </tr>
          </thead>
          <tbody>
            {items.map((row) => {
              const badge =
                row.status >= 500
                  ? "red"
                  : row.status >= 400
                    ? "amber"
                    : "green";
              return (
                <tr key={row.id}>
                  <td>{date(row.createdAt)}</td>
                  <td>
                    <code>{row.method}</code>
                  </td>
                  <td>
                    <code dir="ltr">{row.route}</code>
                  </td>
                  <td>
                    <span className={`badge ${badge}`}>{row.status}</span>
                  </td>
                  <td>{number(row.durationMs)}</td>
                  <td>
                    <code title={row.requestId}>
                      {row.requestId.slice(0, 8)}…
                    </code>
                  </td>
                  <td>
                    {row.userFullName || row.userEmail ? (
                      <>
                        <strong>{row.userFullName || row.userEmail}</strong>
                        {row.userFullName && row.userEmail && (
                          <small className="monitor-id">{row.userEmail}</small>
                        )}
                      </>
                    ) : row.userId ? (
                      <code title={row.userId}>
                        {row.userId.slice(0, 8)}…
                      </code>
                    ) : (
                      <span className="muted">{t("anonymousRequest")}</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {!items.length && <p className="empty">{t("noLogs")}</p>}
      </div>
      <Pagination page={page} hasNext={hasNext} onPage={onPage} />
    </section>
  );
}
