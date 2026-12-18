import { useState, type FormEvent } from "react";
import { useAdminRepository } from "../../../app/ServicesProvider";
import { useLocale } from "../../../core/i18n/LocaleProvider";
import type { User } from "../../users/domain/models";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function MonitoringFilter({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const repo = useAdminRepository();
  const { t } = useLocale();
  const [draft, setDraft] = useState(value);
  const [matches, setMatches] = useState<User[]>([]);
  const [searching, setSearching] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || UUID_RE.test(trimmed)) {
      setMatches([]);
      onChange(trimmed);
      return;
    }
    setSearching(true);
    try {
      const page = await repo.users({
        page: 1,
        pageSize: 6,
        search: trimmed,
        status: "all",
      });
      setMatches(page.items);
    } finally {
      setSearching(false);
    }
  }

  return (
    <div className="monitor-filter-wrap">
      <form className="monitor-toolbar" onSubmit={(e) => void submit(e)}>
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
        <button className="secondary" type="submit" disabled={searching}>
          {t("applyFilter")}
        </button>
        {(value || matches.length > 0) && (
          <button
            className="secondary"
            type="button"
            onClick={() => {
              setDraft("");
              setMatches([]);
              onChange("");
            }}
          >
            {t("clearFilter")}
          </button>
        )}
      </form>
      {matches.length > 0 && (
        <ul className="monitor-suggestions" role="listbox">
          {matches.map((u) => (
            <li key={u.id}>
              <button
                type="button"
                className="text-button"
                onClick={() => {
                  setDraft(u.fullName || u.email || u.id);
                  setMatches([]);
                  onChange(u.id);
                }}
              >
                {u.fullName || u.email || u.id}
                {u.email && u.fullName ? ` (${u.email})` : ""}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
