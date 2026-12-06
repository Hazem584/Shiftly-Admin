import { useLocale } from "../../../core/i18n/LocaleProvider";
import type { StalledStage, StalledWorkspace } from "../domain/retention";

const stageKey: Record<StalledStage, "stalledNoSetup" | "stalledNoEmployees" | "stalledNoAttendance"> = {
  NO_SETUP: "stalledNoSetup",
  NO_EMPLOYEES: "stalledNoEmployees",
  NO_ATTENDANCE: "stalledNoAttendance",
};

export function StalledWorkspacesTable({ items }: { items: StalledWorkspace[] }) {
  const { t, date } = useLocale();
  if (!items.length) {
    return <p className="muted">{t("allWorkspacesActive")}</p>;
  }
  return (
    <div className="table-scroll">
      <table>
        <thead>
          <tr>
            <th>{t("workspace")}</th>
            <th>{t("owner")}</th>
            <th>{t("stoppedAt")}</th>
            <th>{t("createdAt")}</th>
          </tr>
        </thead>
        <tbody>
          {items.map((ws) => (
            <tr key={ws.id}>
              <td>
                <strong>{ws.name}</strong>
              </td>
              <td>
                <strong>{ws.ownerName || ws.ownerEmail || "—"}</strong>
                {ws.ownerEmail && (
                  <small className="monitor-id">
                    <a href={`mailto:${ws.ownerEmail}`}>{ws.ownerEmail}</a>
                  </small>
                )}
              </td>
              <td>
                <span className={`badge ${ws.stage === "NO_SETUP" ? "red" : "amber"}`}>
                  {t(stageKey[ws.stage])}
                </span>
              </td>
              <td>{date(ws.createdAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
