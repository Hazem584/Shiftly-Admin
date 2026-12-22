import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { ServicesProvider } from "../../../app/ServicesProvider";
import { LocaleProvider } from "../../../core/i18n/LocaleProvider";
import { repository } from "../../../test/renderAdmin";
import { SupportImage } from "./SupportImage";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("SupportImage", () => {
  it("rejects SVG and HTML blobs safely", async () => {
    const createUrl = vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:ok");
    const repo = repository({
      supportImage: vi.fn(async () => new Blob(["<svg/>"], { type: "image/svg+xml" })),
    });
    render(
      <LocaleProvider>
        <ServicesProvider repository={repo}>
          <SupportImage id="s1" />
        </ServicesProvider>
      </LocaleProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "عرض الصورة المرفقة" }));
    expect((await screen.findByRole("alert")).textContent).toContain("غير مدعومة");
    expect(createUrl).not.toHaveBeenCalled();
  });

  it("opens valid PNG images in an in-app modal without target=_blank links", async () => {
    vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:safe-png");
    vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
    const repo = repository({
      supportImage: vi.fn(async () => new Blob([new Uint8Array([1, 2, 3])], { type: "image/png" })),
    });
    render(
      <LocaleProvider>
        <ServicesProvider repository={repo}>
          <SupportImage id="s2" />
        </ServicesProvider>
      </LocaleProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "عرض الصورة المرفقة" }));
    const zoomBtn = await screen.findByRole("button", { name: "عرض الصورة" });
    expect(document.querySelector('a[target="_blank"]')).toBeNull();
    fireEvent.click(zoomBtn);
    expect(await screen.findByRole("dialog")).toBeTruthy();
  });
});
