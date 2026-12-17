import { describe, expect, it } from "vitest";
import { friendlyErrorText, isConnectionError } from "./friendly-error";

describe("friendly-error", () => {
  it("reconhece erros de conexão", () => {
    for (const m of [
      "Failed to fetch",
      "TypeError: Load failed",
      "NetworkError when attempting",
      "upstream 503",
    ])
      expect(isConnectionError(m)).toBe(true);
  });
  it("não trata outros erros como conexão", () => {
    expect(isConnectionError("permission denied for table x")).toBe(false);
    expect(friendlyErrorText("permission denied").title).toBe(
      "Não foi possível carregar",
    );
    expect(friendlyErrorText("Failed to fetch").title).toMatch(/servidor/);
  });
});
