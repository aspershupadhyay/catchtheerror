import { describe, expect, it } from "vitest";
import { safeNext } from "@/lib/safe-next";

describe("sign-in redirects", () => {
  it("only sends people back inside the studio", () => {
    expect(safeNext("/admin/review")).toBe("/admin/review");
    expect(safeNext("/admin/oauth/authorize?client_id=x&state=y")).toBe("/admin/oauth/authorize?client_id=x&state=y");
    expect(safeNext("https://evil.example/admin")).toBe("/admin");
    expect(safeNext("//evil.example")).toBe("/admin");
    expect(safeNext("/admin/../learn")).toBe("/admin");
    expect(safeNext(null)).toBe("/admin");
  });
});
