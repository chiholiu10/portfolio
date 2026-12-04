import { describe, expect, it, jest } from "@jest/globals";
import { createServerCache } from "./server-cache";

describe("server cache", () => {
  it("deduplicates concurrent loads and respects the TTL", async () => {
    const now = jest.spyOn(Date, "now").mockReturnValue(1_000);
    const cache = createServerCache<string>(5_000);
    const load = jest.fn(async () => "portfolio");

    await expect(Promise.all([cache(load), cache(load)])).resolves.toEqual([
      "portfolio",
      "portfolio",
    ]);
    expect(load).toHaveBeenCalledTimes(1);

    now.mockReturnValue(6_001);
    await cache(load);
    expect(load).toHaveBeenCalledTimes(2);
    now.mockRestore();
  });

  it("does not cache failed loads", async () => {
    const cache = createServerCache<string>(5_000);
    const load = jest
      .fn<() => Promise<string>>()
      .mockRejectedValueOnce(new Error("Contentful unavailable"))
      .mockResolvedValueOnce("portfolio");

    await expect(cache(load)).rejects.toThrow("Contentful unavailable");
    await expect(cache(load)).resolves.toBe("portfolio");
    expect(load).toHaveBeenCalledTimes(2);
  });
});
