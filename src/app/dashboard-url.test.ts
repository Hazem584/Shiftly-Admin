import { describe, expect, it } from "vitest";
import { formatDashboardHash, readDashboardUrl } from "./dashboard-url";

describe("dashboard-url", () => {
  it("parses valid hash routes and query params", () => {
    expect(readDashboardUrl("#/sessions?userId=u-123")).toEqual({
      page: "sessions",
      alertId: undefined,
      userId: "u-123",
    });
    expect(readDashboardUrl("#/alerts?alertId=a-9")).toEqual({
      page: "alerts",
      alertId: "a-9",
      userId: "",
    });
  });

  it("falls back to overview for empty or invalid routes", () => {
    expect(readDashboardUrl("")).toEqual({ page: "overview", userId: "" });
    expect(readDashboardUrl("#/nonexistent?foo=1")).toEqual({
      page: "overview",
      alertId: undefined,
      userId: "",
    });
  });

  it("formats canonical hash strings", () => {
    expect(formatDashboardHash({ page: "users", userId: "" })).toBe("#/users");
    expect(
      formatDashboardHash({ page: "alerts", alertId: "a-1", userId: "" }),
    ).toBe("#/alerts?alertId=a-1");
  });
});
