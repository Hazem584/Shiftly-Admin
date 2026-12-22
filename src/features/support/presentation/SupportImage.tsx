import { useEffect, useState } from "react";
import { useAdminRepository } from "../../../app/ServicesProvider";
import { useLocale } from "../../../core/i18n/LocaleProvider";
import { ErrorNotice } from "../../../shared/ui/Feedback";
import { Modal } from "../../../shared/ui/Modal";

const ALLOWED_IMAGE_TYPES = new Set(["image/png", "image/jpeg", "image/webp"]);

export function SupportImage({ id }: { id: string }) {
  const repo = useAdminRepository();
  const { t } = useLocale();
  const [url, setUrl] = useState<string>();
  const [image, setImage] = useState<Blob>();
  const [error, setError] = useState<unknown>(null);
  const [invalid, setInvalid] = useState(false);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!image) return;
    const value = URL.createObjectURL(image);
    setUrl(value);
    return () => URL.revokeObjectURL(value);
  }, [image]);
  async function load() {
    if (loading) return;
    setError(null);
    setInvalid(false);
    setLoading(true);
    try {
      const raw = await repo.supportImage(id);
      const mime = raw.type.split(";")[0]?.trim().toLowerCase() ?? "";
      if (!ALLOWED_IMAGE_TYPES.has(mime)) {
        setInvalid(true);
        return;
      }
      setImage(new Blob([raw], { type: mime }));
    } catch (e) {
      setError(e);
    } finally {
      setLoading(false);
    }
  }
  return (
    <div>
      <button
        type="button"
        className="secondary"
        onClick={() => void load()}
        disabled={loading || !!url}
      >
        {t(loading ? "loading" : "supportImage")}
      </button>
      {invalid && (
        <div className="error" role="alert">{t("supportImageInvalid")}</div>
      )}
      <ErrorNotice error={error} />
      {url && (
        <button
          type="button"
          className="secondary"
          aria-label={t("supportImageZoom")}
          onClick={() => setOpen(true)}
        >
          <img className="support-image" src={url} alt={t("supportImage")} />
        </button>
      )}
      {open && url && (
        <Modal title={t("supportImage")} onClose={() => setOpen(false)}>
          <img className="support-image" src={url} alt={t("supportImage")} />
        </Modal>
      )}
    </div>
  );
}
