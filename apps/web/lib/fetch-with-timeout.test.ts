/** @jest-environment jsdom */

import { afterEach, describe, expect, it, jest } from "@jest/globals";
import { fetchWithTimeout } from "./fetch-with-timeout";

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

describe("fetchWithTimeout", () => {
  it("works without AbortSignal.timeout support", async () => {
    const response = { ok: true } as Response;
    const fetchMock = jest.fn<typeof fetch>().mockResolvedValue(response);
    Object.defineProperty(window, "fetch", {
      configurable: true,
      value: fetchMock,
    });

    await expect(
      fetchWithTimeout("/api/test", { method: "POST" }, 1_000),
    ).resolves.toBe(response);
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/test",
      expect.objectContaining({ signal: expect.any(AbortSignal) }),
    );
  });

  it("aborts a request after the configured timeout", async () => {
    jest.useFakeTimers();
    const fetchMock = jest.fn<typeof fetch>().mockImplementation(
      (_input, init) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener("abort", () => {
            reject(new DOMException("The operation was aborted", "AbortError"));
          });
        }),
    );
    Object.defineProperty(window, "fetch", {
      configurable: true,
      value: fetchMock,
    });

    const request = fetchWithTimeout("/api/test", {}, 1_000);
    const assertion = expect(request).rejects.toMatchObject({
      name: "AbortError",
    });
    await jest.advanceTimersByTimeAsync(1_000);

    await assertion;
  });
});
