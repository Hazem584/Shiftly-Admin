import { useAudit } from "../application/useAudit";
import { useLocale } from "../../../core/i18n/LocaleProvider";
import { ErrorNotice, Loading } from "../../../shared/ui/Feedback";
import { Pagination } from "../../../shared/ui/Pagination";
import { AuditDetailsView } from "./AuditDetailsView";

const actionKeys = {
  SETTINGS_UPDATED: "settingsUpdated",
  USER_SUSPENDED: "userSuspended",
  USER_RESTORED: "userRestored",
  ACCOUNT_DELETION_STARTED: "deletionStarted",
  ACCOUNT_DELETED: "accountDeleted",
  ALERT_ACKNOWLEDGED: "alertAcknowledged",
  ALERT_POLICY_UPDATED: "alertPolicyUpdated",
  RELEASE_UPDATED: "releaseUpdated",
  ADMIN_ACCESS_UPDATED: "adminAccessUpdated",
  SUPPORT_REPORT_UPDATED: "supportReportUpdated",
  APP_ICON_UPLOADED: "appIconUploaded",
  APP_ICON_SELECTED: "appIconSelected",
} as const;

export function AuditPage({ refresh }: { refresh: number }) {
  const { t, date } = useLocale();
  const state = useAudit(refresh);
  const { page, setPage } = state;
  return (
    <section className="panel">
      <div className="panel-heading">
        <div>
          <h2>{t("auditTitle")}</h2>
          <p>{t("auditDescription")}</p>
        </div>
      </div>
      <ErrorNotice error={state.error} />
      {!state.data && state.loading ? (
        <Loading />
      ) : (
        !state.error && (
          <>
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>{t("action")}</th>
                    <th>{t("administrator")}</th>
                    <th>{t("target")}</th>
                    <th>{t("time")}</th>
                    <th>{t("details")}</th>
                  </tr>
                </thead>
                <tbody>
                  {state.data?.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <strong>
                          {item.action in actionKeys
                            ? t(actionKeys[item.action as keyof typeof actionKeys])
                            : item.action}
                        </strong>
                      </td>
                      <td>
                        <strong>
                          {item.actorName || item.actorEmail || item.actorId}
                        </strong>
                        {(item.actorName || item.actorEmail) && (
                          <small className="monitor-id">
                            {item.actorEmail || item.actorId.slice(0, 8)}
                          </small>
                        )}
                      </td>
                      <td>
                        <strong>{item.targetLabel || item.targetId}</strong>
                        {item.targetLabel && (
                          <small className="monitor-id" title={item.targetId}>
                            {item.targetId}
                          </small>
                        )}
                      </td>
                      <td>{date(item.createdAt)}</td>
                      <td>
                        <AuditDetailsView details={item.details} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!state.data?.length && <div className="empty">{t("emptyAudit")}</div>}
            </div>
            <Pagination page={page} hasNext={state.data?.length === 50} onPage={setPage} />
          </>
        )
      )}
    </section>
  );
}
