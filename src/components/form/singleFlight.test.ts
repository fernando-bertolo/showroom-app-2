import { describe, expect, it, vi } from "vitest";

import { singleFlight } from "./singleFlight";

describe("singleFlight", () => {
  it("ignora o segundo pedido enquanto o primeiro não termina", async () => {
    const once = singleFlight();
    let finish = () => {};
    const send = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)));
    const first = once(send);
    await once(send);
    expect(send).toHaveBeenCalledTimes(1);
    finish();
    await first;
    void once(send);
    expect(send).toHaveBeenCalledTimes(2);
  });

  it("libera depois de uma falha", async () => {
    const once = singleFlight();
    await expect(once(() => Promise.reject(new Error("fora do ar")))).rejects.toThrow("fora do ar");
    const send = vi.fn(async () => {});
    await once(send);
    expect(send).toHaveBeenCalledTimes(1);
  });
});
