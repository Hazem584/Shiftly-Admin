import { useLocale } from "../../../core/i18n/LocaleProvider";
import { ErrorNotice } from "../../../shared/ui/Feedback";
import { useRetention } from "../application/useRetention";
import { StalledWorkspacesTable } from "./StalledWorkspacesTable";

export function RetentionFunnelPanel({ refresh }: { refresh: number }) {
  const { t, number } = useLocale();
  const state = useRetention(refresh);
  const data = state.data;
  if (state.error) return <ErrorNotice error={state.error} />;
  if (!data) return null;

  const total = Math.max(data.funnel.totalWorkspaces, 1);
  const steps = [
    { label: t("funnelSignedUp"), count: data.funnel.totalWorkspaces },
    { label: t("funnelSetup"), count: data.funnel.withSetup },
    { label: t("funnelEmployees"), count: data.funnel.withEmployees },
    { label: t("funnelAttendance"), count: data.funnel.withAttendance },
  ];
  const kpis = [
    { label: t("dauUsers"), value: data.dauUsers },
    { label: t("wauUsers"), value: data.wauUsers },
    { label: t("dauWorkspaces"), value: data.dauWorkspaces },
    { label: t("wauWorkspaces"), value: data.wauWorkspaces },
  ];

  return (
    <section className="panel">
      <div className="panel-heading">
        <div>
          <h2>{t("retentionTitle")}</h2>
          <p>{t("retentionSubtitle")}</p>
        </div>
      </div>
      <div className="stats-grid">
        {kpis.map((kpi, i) => (
          <article className={`stat-card stat-${i}`} key={kpi.label}>
            <span>{kpi.label}</span>
            <strong>{number(kpi.value)}</strong>
          </article>
        ))}
      </div>
      <h3 className="monitor-title">{t("activationFunnel")}</h3>
      <div className="traffic-chart">
        {steps.map((step) => {
          const pct = Math.round((step.count / total) * 100);
          return (
            <div className="traffic-row" key={step.label}>
              <span>{step.label}</span>
              <div className="traffic-track">
                <div className="traffic-bar" style={{ width: `${Math.max(2, pct)}%` }} />
              </div>
              <strong>{number(step.count)} ({pct}%)</strong>
            </div>
          );
        })}
      </div>
      <h3 className="monitor-title">{t("stalledWorkspaces")}</h3>
      <StalledWorkspacesTable items={data.stalledWorkspaces} />
    </section>
  );
}
