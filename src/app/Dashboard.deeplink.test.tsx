import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, waitFor } from "@testing-library/react";
import type { Session } from "@supabase/supabase-js";
import { renderAdmin, repository } from "../test/renderAdmin";
import { Dashboard } from "./Dashboard";

const session = { user: { id: "u1", email: "admin@shiftly.app" } } as Session;

afterEach(() => {
  cleanup();
  localStorage.clear();
  sessionStorage.clear();
  window.location.hash = "";
});

describe("Dashboard deep links", () => {
  it("preserves initial deep-link hash while authorization loads", async () => {
    window.location.hash = "#/audit";
    type AuthData = {
      id: string;
      role: "OWNER";
      permissions: readonly ("overview.read" | "audit.read")[];
    };
    let resolveAuth!: (value: AuthData) => void;
    const authorize = vi.fn(
      () => new Promise<AuthData>((resolve) => { resolveAuth = resolve; }),
    );
    const audit = vi.fn(async () => []);
    renderAdmin(
      <Dashboard session={session} />,
      repository({ authorize: authorize as never, audit: audit as never }),
    );
    expect(window.location.hash).toBe("#/audit");
    resolveAuth({
      id: "u1",
      role: "OWNER",
      permissions: ["overview.read", "audit.read"],
    });
    await waitFor(() => expect(audit).toHaveBeenCalled());
    expect(window.location.hash).toBe("#/audit");
  });
});
