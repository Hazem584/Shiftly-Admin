import { useCallback, useState } from "react";
import { useAdminRepository } from "../../../app/ServicesProvider";
import { useLocale } from "../../../core/i18n/LocaleProvider";
import { useResource } from "../../../shared/hooks/useResource";
import { ErrorNotice, Loading } from "../../../shared/ui/Feedback";
import { MonitoringFilter } from "./MonitoringFilter";
import { RequestLogTable } from "./RequestLogTable";
import { RequestsTrafficPanels } from "./RequestsTrafficPanels";
import type { MonitoringQuery } from "../domain/models";
import "./monitoring.css";

export function RequestsPage({ refresh }: { refresh: number }) {
  const repository = useAdminRepository();
  const { t } = useLocale();
  const [query, setQuery] = useState<MonitoringQuery>({
    page: 1,
    period: "day",
    status: "all",
    userId: "",
  });
  const state = useResource(
    useCallback((signal) => repository.requests(query, signal), [repository, query]),
    true,
    refresh,
  );
  const data = state.data;
  return (
    <div className="monitoring-page">
      <p className="muted">{t("trafficNote")}</p>
      <section className="panel monitor-controls">
        <div className="monitor-toolbar">
          {(["day", "week", "month"] as const).map((period) => (
            <button
              className={query.period === period ? "primary" : "secondary"}
              aria-pressed={query.period === period}
              key={period}
              onClick={() => setQuery((q) => ({ ...q, period, page: 1 }))}
            >
              {t(period)}
            </button>
          ))}
          <select
            aria-label={t("requestErrors")}
            value={query.status}
            onChange={(e) =>
              setQuery((q) => ({
                ...q,
                status: e.target.value as "all" | "errors",
                page: 1,
              }))
            }
          >
            <option value="all">{t("allRequests")}</option>
            <option value="errors">{t("onlyErrors")}</option>
          </select>
        </div>
        <MonitoringFilter
          value={query.userId ?? ""}
          onChange={(userId) => setQuery((q) => ({ ...q, userId, page: 1 }))}
        />
      </section>
      <ErrorNotice error={state.error} />
      {!data && state.loading ? (
        <Loading />
      ) : (
        !state.error &&
        data && (
          <>
            <RequestsTrafficPanels data={data} />
            <RequestLogTable
              items={data.items}
              page={query.page}
              hasNext={data.hasNext}
              onPage={(page) => setQuery((q) => ({ ...q, page }))}
            />
          </>
        )
      )}
    </div>
  );
}
