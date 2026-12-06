import { useLocale } from "../../../core/i18n/LocaleProvider";
import type { MessageKey } from "../../../core/i18n/messages";
import { Modal } from "../../../shared/ui/Modal";
import {
  explainError,
  formatErrorTitle,
} from "../../monitoring/presentation/error-summary";
import type { OperationalAlert } from "../domain/models";

export function AlertDetails({
  alert,
  onClose,
  onUser,
}: {
  alert: OperationalAlert;
  onClose: () => void;
  onUser?: (id: string) => void;
}) {
  const { t, locale, date, number } = useLocale();
  const m = alert.details.metrics;
  const cases = [...alert.details.samples, ...alert.details.appSamples];
  return (
    <Modal title={t(("alertKind_" + alert.kind) as MessageKey)} onClose={onClose}>
      <p>
        {date(alert.detectedAt)} · {t(("alertState_" + alert.status) as MessageKey)}
      </p>
      <dl className="operations-metrics">
        <dt>{t("alertErrorCount")}</dt>
        <dd>{number(m.errors + m.appErrors)}</dd>
        <dt>{t("alertChatP95")}</dt>
        <dd>{number(m.chatP95Ms)}</dd>
        <dt>{t("alertBacklog")}</dt>
        <dd>{number(m.pushCount)}</dd>
        <dt>{t("alertOldest")}</dt>
        <dd>{number(m.pushOldestSeconds)}</dd>
      </dl>
      <h3>{t("alertsSamples")}</h3>
      {cases.map((s, i) => {
        const title = formatErrorTitle({
          kind: s.kind || s.type,
          message: s.message,
          method: s.method,
          route: s.route,
          status: s.status,
        });
        const userLabel =
          s.userFullName && s.userEmail
            ? `${s.userFullName} (${s.userEmail})`
            : s.userFullName || s.userEmail || s.userId || t("anonymousRequest");
        return (
          <article className="alert-sample" key={`${s.requestId || s.id || s.sessionId}-${i}`}>
            <strong dir="ltr">{title}</strong>
            <p>{explainError({ kind: s.kind, message: s.message, status: s.status }, locale)}</p>
            <small>
              {t("affectedUser")}: {userLabel} · {date(s.createdAt)}
              {s.durationMs !== undefined && s.durationMs !== null
                ? ` · ${number(s.durationMs)} ms`
                : ""}
            </small>
            {(s.requestId || s.sessionId || s.id) && (
              <code dir="ltr">{s.requestId || s.sessionId || s.id}</code>
            )}
            {s.userId && onUser && (
              <button className="secondary" onClick={() => onUser(s.userId!)}>
                {t("viewUserErrors")}
              </button>
            )}
          </article>
        );
      })}
    </Modal>
  );
}
