import { useLocale } from "../../../core/i18n/LocaleProvider";

function formatValue(value: unknown): string {
  if (value === null || value === undefined) return "—";
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }
  if (Array.isArray(value)) return value.map(formatValue).join(", ");
  return JSON.stringify(value);
}

export function AuditDetailsView({ details }: { details: unknown }) {
  const { t } = useLocale();
  const obj =
    details && typeof details === "object" && !Array.isArray(details)
      ? (details as Record<string, unknown>)
      : null;
  const entries = obj
    ? Object.entries(obj).filter(([, v]) => v !== undefined && v !== null)
    : [];

  return (
    <details>
      <summary>{t("view")}</summary>
      {!entries.length ? (
        <p className="muted">{t("noExtraDetails")}</p>
      ) : (
        <dl>
          {entries.map(([key, value]) => (
            <div key={key}>
              <dt>{key}</dt>
              <dd dir="ltr">{formatValue(value)}</dd>
            </div>
          ))}
        </dl>
      )}
    </details>
  );
}
