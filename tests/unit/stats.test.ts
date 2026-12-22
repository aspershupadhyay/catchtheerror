import { describe, expect, it } from "vitest";
import { blastRadius, cleanRun, cleanRunVerdict, leadCheck, urlParts, type Layer } from "@/lib/stats";

describe("cleanRun", () => {
  it("matches the lesson's headline number: 95% per step over 20 steps is about 36%", () => {
    expect(cleanRun(0.95, 20)).toBeCloseTo(0.3585, 4);
  });
  it("is 1 for a perfect step and 0 for a failing one", () => {
    expect(cleanRun(1, 50)).toBe(1);
    expect(cleanRun(0, 3)).toBe(0);
  });
  it("crosses 50% at step 14, as the lesson title says", () => {
    expect(cleanRun(0.95, 13)).toBeGreaterThan(0.5);
    expect(cleanRun(0.95, 14)).toBeLessThan(0.5);
  });
  it("labels the result", () => {
    expect(cleanRunVerdict(0.95)).toBe("ship it");
    expect(cleanRunVerdict(0.82)).toBe("usually works");
    expect(cleanRunVerdict(0.6)).toBe("a coin flip, roughly");
    expect(cleanRunVerdict(0.49)).toBe("a coin flip, roughly");
    expect(cleanRunVerdict(0.36)).toBe("mostly fails");
    expect(cleanRunVerdict(0.01)).toBe("almost never finishes");
  });
});

describe("leadCheck", () => {
  it("calls a 2-point lead on 200 questions noise, as the home page says", () => {
    const r = leadCheck(72, 70, 200);
    expect(r.gap).toBeCloseTo(2, 6);
    expect(r.real).toBe(false);
  });
  it("calls the lab's default (82 vs 79 on 500) within the noise", () => {
    const r = leadCheck(82, 79, 500);
    expect(r.noise).toBeCloseTo(4.9, 1);
    expect(r.real).toBe(false);
  });
  it("calls a big sample's lead real", () => {
    expect(leadCheck(82, 79, 20000).real).toBe(true);
  });
  it("stays finite and humble at the edges (n=1, 100 vs 0)", () => {
    const r = leadCheck(100, 0, 1);
    expect(Number.isFinite(r.noise)).toBe(true);
    expect(r.real).toBe(false);
  });
  it("clamps scores to 0–100", () => {
    expect(leadCheck(150, -20, 100).gap).toBe(100);
  });
});

describe("urlParts", () => {
  it("takes an address apart", () => {
    const p = urlParts("https://example.com/guides/start?lang=en&page=2#install");
    expect(p).toMatchObject({ scheme: "https", host: "example.com", port: "443 (default)", path: "/guides/start", query: "lang=en&page=2", fragment: "install" });
    expect(p?.params).toEqual([
      ["lang", "en"],
      ["page", "2"],
    ]);
  });
  it("keeps an explicit port", () => {
    expect(urlParts("http://localhost:3000/")?.port).toBe("3000");
  });
  it("rejects something that isn't a full address", () => {
    expect(urlParts("example.com")).toBeNull();
    expect(urlParts("")).toBeNull();
  });
});

describe("blastRadius", () => {
  const through = (on: Layer[]) => blastRadius(new Set(on)).filter((a) => !a.stopper).map((a) => a.key);
  it("lets everything through with no defences", () => {
    expect(through([])).toEqual(["persist", "steal", "send", "wipe"]);
  });
  it("stops everything with every defence on", () => {
    expect(through(["least", "sandbox", "allowlist", "gate", "lock"])).toEqual([]);
  });
  it("shows that an approval gate alone is switched off by the injection", () => {
    const r = blastRadius(new Set<Layer>(["gate"]));
    expect(r.filter((a) => !a.stopper).map((a) => a.key)).toEqual(["persist", "steal", "send", "wipe"]);
    expect(r.find((a) => a.key === "send")?.gateBypassed).toBe(true);
  });
  it("keeps the gate working once the config is locked", () => {
    expect(through(["gate", "lock"])).toEqual(["steal"]);
  });
  it("names the first defence that stopped each action", () => {
    expect(blastRadius(new Set<Layer>(["sandbox", "lock"])).map((a) => a.stopper)).toEqual(["lock", "sandbox", null, "sandbox"]);
  });
});
