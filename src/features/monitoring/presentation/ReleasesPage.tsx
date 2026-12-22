import { useCallback, useState } from "react";
import { useAdminRepository } from "../../../app/ServicesProvider";
import { usePermissions } from "../../../core/auth/admin-access";
import { useLocale } from "../../../core/i18n/LocaleProvider";
import { useResource } from "../../../shared/hooks/useResource";
import { ErrorNotice, Loading } from "../../../shared/ui/Feedback";
import { ReleaseForm } from "./ReleaseForm";
import "./monitoring.css";

const RELEASE_PLATFORMS = ["android", "ios", "web"] as const;

export function ReleasesPage() {
  const repository = useAdminRepository();
  const { can } = usePermissions();
  const { t } = useLocale();
  const [savedPlatform, setSavedPlatform] = useState<string | null>(null);
  const state = useResource(
    useCallback((signal) => repository.releases(signal), [repository]),
  );
  return (
    <div className="monitoring-page">
      {!can("releases.write") && <p>{t("readOnlyAccess")}</p>}
      <p className="muted">{t("releaseDescription")}</p>
      <p>{t("releaseHelp")}</p>
      <button
        className="secondary"
        onClick={() => {
          setSavedPlatform(null);
          state.refresh();
        }}
      >
        {t("refreshRelease")}
      </button>
      <ErrorNotice error={state.error} />
      {savedPlatform && (
        <p role="status">
          {t("releaseSaved")} · {savedPlatform}
        </p>
      )}
      {state.loading ? (
        <Loading />
      ) : (
        !state.error &&
        state.data && (
          <div className="release-grid">
            {RELEASE_PLATFORMS.map((platform) => {
              const saved = state.data?.find((v) => v.platform === platform);
              return (
                <ReleaseForm
                  key={`${platform}:${saved?.revision ?? 0}`}
                  platform={platform}
                  saved={saved}
                  onSaved={(result) => {
                    setSavedPlatform(result.platform);
                    state.setData((items) => [
                      ...(items ?? []).filter((v) => v.platform !== platform),
                      result,
                    ]);
                  }}
                />
              );
            })}
          </div>
        )
      )}
    </div>
  );
}
