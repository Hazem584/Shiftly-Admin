import { describe, expect, it } from "vitest";
import { explainError, formatErrorTitle } from "./error-summary";

describe("error-summary", () => {
  it("does not misclassify duration substrings like 1500ms as 500", () => {
    const msg = explainError({ status: 400, message: "Request took 1500ms" }, "en");
    expect(msg).toBe("Request took 1500ms");
  });

  it("classifies numeric statuses accurately", () => {
    expect(explainError({ status: 401 }, "en")).toContain("401");
    expect(explainError({ status: 403 }, "en")).toContain("403");
    expect(explainError({ status: 404 }, "en")).toContain("404");
    expect(explainError({ status: 429 }, "en")).toContain("429");
    expect(explainError({ status: 503 }, "en")).toContain("500");
  });

  it("formats error titles with method, route, and status", () => {
    expect(
      formatErrorTitle({ method: "POST", route: "/api/v1/login", status: 401 }),
    ).toBe("POST /api/v1/login · 401");
  });
});
