import { useState, type FormEvent } from "react";
import { useLocale } from "../../../core/i18n/LocaleProvider";
import { ErrorNotice } from "../../../shared/ui/Feedback";
import { MonitoringSuggestions } from "./MonitoringSuggestions";
import { useMonitoringUserSearch } from "./useMonitoringUserSearch";

export function MonitoringFilter({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const { t } = useLocale();
  const [draft, setDraft] = useState(value);
  const s = useMonitoringUserSearch(onChange);

  function submit(e: FormEvent) {
    e.preventDefault();
    void s.search(draft);
  }

  const canClear = Boolean(
    value || s.matches.length > 0 || s.searchedEmpty || s.hint !== null,
  );
  return (
    <div className="monitor-filter-wrap">
      <form className="monitor-toolbar" onSubmit={submit}>
        <label>
          {t("userIdFilter")}
          <input
            aria-label={t("userIdFilter")}
            value={draft}
            placeholder={t("searchPlaceholder")}
            title={t("userIdHint")}
            onChange={(e) => setDraft(e.target.value)}
          />
        </label>
        <button className="secondary" type="submit" disabled={s.searching}>
          {t("applyFilter")}
        </button>
        {canClear && (
          <button
            className="secondary"
            type="button"
            onClick={() => {
              setDraft("");
              s.reset();
              onChange("");
            }}
          >
            {t("clearFilter")}
          </button>
        )}
      </form>
      <ErrorNotice error={s.error} />
      {s.hint && <p className="muted" role="status">{s.hint}</p>}
      {s.searchedEmpty && (
        <p className="muted" role="status">{t("emptyUsers")}</p>
      )}
      <MonitoringSuggestions
        matches={s.matches}
        onSelect={(u) => {
          setDraft(u.fullName || u.email || u.id);
          s.clearMatches();
          onChange(u.id);
        }}
      />
    </div>
  );
}
