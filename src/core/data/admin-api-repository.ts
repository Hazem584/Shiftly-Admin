import type { AdminRepository } from "../domain/admin-repository";
import { request } from "./http-client";
function queryPath(path: string, query: object): string {
  const params = Object.entries(query)
    .filter(([, value]) => value !== undefined && value !== "")
    .map(([key, value]) => [key, String(value)]);
  return `${path}?${new URLSearchParams(params)}`;
}

export const adminRepository: AdminRepository = {
  administrators: (signal) => request("administrators", { signal }),
  saveAdministrator: (value) =>
    request("administrators", { method: "PUT", body: JSON.stringify(value) }),
  alerts: (signal) => request("alerts", { signal }),
  acknowledgeAlert: (id) =>
    request(`alerts/${id}/acknowledge`, { method: "POST" }),
  saveAlertPolicy: ({
    revision,
    errorCount,
    errorRatePercent,
    minimumRequests,
    chatP95Ms,
    minimumChatRequests,
    pushBacklogCount,
    pushOldestSeconds,
  }) =>
    request("alerts/policy", {
      method: "PUT",
      body: JSON.stringify({
        revision,
        errorCount,
        errorRatePercent,
        minimumRequests,
        chatP95Ms,
        minimumChatRequests,
        pushBacklogCount,
        pushOldestSeconds,
      }),
    }),
  support: (query, signal) => request(queryPath("support", query), { signal }),
  supportTicket: (id, signal) => request(`support/${id}`, { signal }),
  supportAssignees: (signal) => request("support/assignees", { signal }),
  replySupport: (id, body, clientId) =>
    request(`support/${id}/replies`, {
      method: "POST",
      body: JSON.stringify({ body, clientId }),
    }),
  updateSupport: (id, value) =>
    request(`support/${id}`, { method: "PATCH", body: JSON.stringify(value) }),
  supportImage: (id, signal) =>
    request(`support/${id}/image`, { signal }, "blob"),
  requests: (query, signal) =>
    request(queryPath("monitoring/requests", query), { signal }),
  sessions: (query, signal) =>
    request(queryPath("monitoring/sessions", query), { signal }),
  errors: (query, signal) =>
    request(queryPath("monitoring/errors", query), { signal }),
  releases: (signal) => request("releases", { signal }),
  saveRelease: ({
    testerVerified,
    platform,
    version,
    build,
    message,
    url,
    required,
    enabled,
    revision,
  }) =>
    request("releases", {
      method: "PUT",
      body: JSON.stringify({
        testerVerified: testerVerified === true,
        platform,
        version,
        build,
        message,
        url,
        required,
        enabled,
        revision,
      }),
    }),
  authorize: (signal) => request("me", { signal }),
  overview: (signal) => request("overview", { signal }),
  retention: (signal) => request("retention", { signal }),
  settings: (signal) => request("settings", { signal }),
  saveSettings: ({
    mode,
    title,
    message,
    announcement,
    registrationEnabled,
    supportEmail,
    revision,
  }) =>
    request("settings", {
      method: "PATCH",
      body: JSON.stringify({
        mode,
        title,
        message,
        announcement,
        registrationEnabled,
        supportEmail: supportEmail || undefined,
        revision,
      }),
    }),
  users: (query, signal) => request(queryPath("users", query), { signal }),
  setAccess: (user, reason) =>
    request(`users/${user.id}/access`, {
      method: "PATCH",
      body: JSON.stringify({ suspended: !user.isSuspended, reason }),
    }),
  deletionPreview: (id, signal) =>
    request(`users/${id}/deletion-preview`, { signal }),
  deleteAccount: (id, confirmation, fingerprint) =>
    request(
      `users/${id}`,
      {
        method: "DELETE",
        body: JSON.stringify({ confirmation, fingerprint }),
      },
      "json",
      90_000,
    ),
  deletionJobs: (signal) => request("deletions", { signal }),
  retryDeletion: (id) =>
    request(`deletions/${id}/retry`, { method: "POST" }, "json", 90_000),
  workspaces: (page, signal) => request(`workspaces?page=${page}`, { signal }),
  audit: (page, signal) => request(`audit?page=${page}`, { signal }),
};
