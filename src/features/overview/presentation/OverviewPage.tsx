import { usePermissions } from "../../../core/auth/admin-access";
import { ArrowUpLeft } from "lucide-react";
import { useOverview } from "../application/useOverview";
import type { PageId } from "../../../app/navigation";
import { useLocale } from "../../../core/i18n/LocaleProvider";
import { ErrorNotice, Loading } from "../../../shared/ui/Feedback";
import { StatusBanner } from "./StatusBanner";
import { StatisticsGrid } from "./StatisticsGrid";
import { QuickActions } from "./QuickActions";
import { RetentionFunnelPanel } from "./RetentionFunnelPanel";
export function OverviewPage({
  refresh,
  onNavigate,
}: {
  refresh: number;
  onNavigate: (page: PageId) => void;
}) {
  const { t } = useLocale();
  const { can } = usePermissions();
  const state = useOverview(refresh);
  if (state.error) return <ErrorNotice error={state.error} />;
  return (
    <>
      {!state.data ? (
        <Loading />
      ) : (
        <>
          <StatusBanner
            settings={state.data.status}
            onManage={() => onNavigate("settings")}
          />
          <StatisticsGrid data={state.data} />
        </>
      )}
      <RetentionFunnelPanel refresh={refresh} />
      {state.data && (
        <div className="overview-grid">
          <QuickActions onNavigate={onNavigate} />
          <section className="panel health-panel">
            <span className="eyebrow">{t("userExperience")}</span>
            <h2>{t("messageTitle")}</h2>
            <p>{t("messageDetail")}</p>
            <div className="announcement-preview">
              {state.data.status.announcement || t("noAnnouncement")}
            </div>
            {can("settings.read") && (
              <button
                className="secondary"
                onClick={() => onNavigate("settings")}
              >
                {t("editMessage")}
                <ArrowUpLeft className="directional" size={16} />
              </button>
            )}
          </section>
        </div>
      )}
    </>
  );
}
