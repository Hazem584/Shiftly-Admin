import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import type { Session } from "@supabase/supabase-js";
import { renderAdmin, repository, settings } from "../test/renderAdmin";
import { ApiError } from "../core/data/http-client";
import { Dashboard } from "./Dashboard";

const session = { user: { id: "u1", email: "admin@shiftly.app" } } as Session;

afterEach(() => {
  cleanup();
  localStorage.clear();
  sessionStorage.clear();
  window.location.hash = "";
});

describe("Dashboard", () => {
  it("keeps mounted page on transient auth error and drops access on 401", async () => {
    let calls = 0;
    const authorize = vi.fn(async () => {
      calls++;
      if (calls === 1) {
        return {
          id: "u1",
          role: "OWNER" as const,
          permissions: ["overview.read", "alerts.read"] as const,
        };
      }
      if (calls === 2) throw new ApiError("NETWORK_ERROR", 0);
      throw new ApiError("UNAUTHORIZED", 401);
    });
    renderAdmin(
      <Dashboard session={session} />,
      repository({
        authorize: authorize as never,
        overview: vi.fn(async () => ({
          status: settings,
          usersCount: 1,
          activeUsersCount: 1,
          suspendedUsersCount: 0,
          workspacesCount: 1,
          onlineUsersCount: 1,
          latestUsers: [],
        })) as never,
        alerts: vi.fn(async () => ({
          items: [],
          policy: {
            revision: 1,
            errorCount: 5,
            errorRatePercent: 5,
            minimumRequests: 10,
            chatP95Ms: 1000,
            minimumChatRequests: 10,
            pushBacklogCount: 10,
            pushOldestSeconds: 60,
            lastEvaluatedAt: null,
          },
        })) as never,
      }),
    );

    expect(await screen.findByText("SHIFTLY / PLATFORM CONTROL")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "تحديث البيانات" }));
    await waitFor(() => expect(authorize).toHaveBeenCalledTimes(2));
    expect(screen.queryByText("SHIFTLY / PLATFORM CONTROL")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "تحديث البيانات" }));
    await waitFor(() => expect(authorize).toHaveBeenCalledTimes(3));
    expect(await screen.findByRole("alert")).toBeTruthy();
  });

  it("syncs URL hash when navigating between pages", async () => {
    renderAdmin(
      <Dashboard session={session} />,
      repository({
        authorize: vi.fn(async () => ({
          id: "u1",
          role: "OWNER" as const,
          permissions: ["overview.read", "audit.read"] as const,
        })) as never,
        overview: vi.fn(async () => ({
          status: settings,
          usersCount: 1,
          activeUsersCount: 1,
          suspendedUsersCount: 0,
          workspacesCount: 1,
          onlineUsersCount: 1,
          latestUsers: [],
        })) as never,
        audit: vi.fn(async () => []) as never,
      }),
    );

    const auditNav = await screen.findByRole("button", { name: "سجل النشاط" });
    fireEvent.click(auditNav);
    await waitFor(() => expect(window.location.hash).toBe("#/audit"));
  });
});
