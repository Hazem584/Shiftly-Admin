import { useLocale } from "../../../core/i18n/LocaleProvider";
import type { RequestMetrics } from "../domain/models";

export function RequestsTrafficPanels({ data }: { data: RequestMetrics }) {
  const { t, number } = useLocale();
  const maxTotal = Math.max(...data.series.map((v) => v.total), 1);
  return (
    <>
      <section className="stats-grid">
        {(["total", "errors", "averageMs", "p95Ms"] as const).map((key, i) => (
          <article className={`stat-card stat-${i}`} key={key}>
            <span>
              {t(
                key === "total"
                  ? "requestTotal"
                  : key === "errors"
                    ? "requestErrors"
                    : key,
              )}
            </span>
            <strong>{number(data.summary[key])}</strong>
          </article>
        ))}
      </section>
      <section className="panel monitor-controls">
        <h2>{t("dailyTraffic")}</h2>
        <div className="traffic-chart">
          {data.series.map((row) => (
            <div className="traffic-row" key={row.date}>
              <time dir="ltr">{row.date}</time>
              <div className="traffic-track">
                <div
                  className="traffic-bar"
                  style={{ width: `${Math.max(1, (row.total / maxTotal) * 100)}%` }}
                />
              </div>
              <span>
                {number(row.total)} · {t("requestErrors")}: {number(row.errors)}
              </span>
            </div>
          ))}
        </div>
        {!data.series.length && <p className="empty">{t("noLogs")}</p>}
      </section>
      <section className="panel">
        <h2 className="monitor-title">{t("endpoints")}</h2>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>{t("method")}</th>
                <th>{t("route")}</th>
                <th>{t("requestTotal")}</th>
                <th>{t("requestErrors")}</th>
                <th>{t("averageMs")}</th>
              </tr>
            </thead>
            <tbody>
              {data.endpoints.map((row) => (
                <tr key={`${row.method}:${row.route}`}>
                  <td><code>{row.method}</code></td>
                  <td><code dir="ltr">{row.route}</code></td>
                  <td>{number(row.total)}</td>
                  <td>{number(row.errors)}</td>
                  <td>{number(row.averageMs)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
