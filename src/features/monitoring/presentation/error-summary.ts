export interface ErrorLike {
  kind?: string | null;
  message?: string | null;
  method?: string | null;
  route?: string | null;
  status?: number | null;
}

export function explainError(err: ErrorLike, locale: string): string {
  const isAr = locale === "ar";
  const status = err.status ?? 0;
  const msg = (err.message ?? "").toUpperCase();
  if (status === 401 || /\bUNAUTHORIZED\b/.test(msg)) {
    return isAr
      ? "انتهت جلسة الدخول أو التوكن غير صالح — يحتاج المستخدم لتسجيل الدخول أو تحديث الجلسة."
      : "Sign-in session expired or token is invalid (401 Unauthorized).";
  }
  if (status === 403 || /\bFORBIDDEN\b/.test(msg)) {
    return isAr
      ? "المستخدم لا يملك صلاحية تنفيذ هذا الطلب (403 Forbidden)."
      : "User does not have permission for this action (403 Forbidden).";
  }
  if (status === 404 || /\bNOT_FOUND\b/.test(msg)) {
    return isAr
      ? "العنصر أو المسار المطلوب غير موجود (404 Not Found)."
      : "Requested resource or endpoint was not found (404).";
  }
  if (status === 429 || /\bTOO_MANY\b/.test(msg)) {
    return isAr
      ? "تم تجاوز الحد المسموح للطلبات مؤقتاً (429 Rate limit)."
      : "Rate limit reached for this user or endpoint (429).";
  }
  if (status >= 500 || /\bINTERNAL_SERVER_ERROR\b/.test(msg)) {
    return isAr
      ? "خطأ داخلي غير متوقع في الخادم أثناء تنفيذ هذا الطلب (500)."
      : "Unexpected server error while processing this endpoint (500).";
  }
  if (/\b(TIMEOUT|ECONNREFUSED|NETWORK_ERROR)\b/.test(msg)) {
    return isAr
      ? "انقطع الاتصال بالخادم أو انتهى وقت انتظار الطلب."
      : "Network connection failed or request timed out.";
  }
  return err.message || (isAr ? "حدث خطأ غير معروف" : "Unknown error");
}

export function formatErrorTitle(err: ErrorLike): string {
  if (err.route) {
    const method = err.method ? `${err.method} ` : "";
    const status = err.status ? ` · ${err.status}` : "";
    return `${method}${err.route}${status}`;
  }
  return err.message || err.kind || "Error";
}
