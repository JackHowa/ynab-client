import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  DEFAULT_BYOK_MODEL,
  LLM_KEY_HEADER,
  LLM_MODEL_HEADER,
  byokHeaders,
  clearByok,
  getByok,
  setByok,
} from "@/lib/byok";

describe("bring your own key", () => {
  beforeEach(() => {
    const store = new Map<string, string>();
    vi.stubGlobal("window", {
      sessionStorage: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => store.set(k, v),
        removeItem: (k: string) => store.delete(k),
      },
    });
  });

  it("sends no headers until a key is set", () => {
    expect(getByok()).toBeNull();
    expect(byokHeaders()).toEqual({});
  });

  it("trims the key and sends it with the chosen model", () => {
    setByok("  test-key  ", "anthropic/claude-sonnet-4-6");
    expect(byokHeaders()).toEqual({
      [LLM_KEY_HEADER]: "test-key",
      [LLM_MODEL_HEADER]: "anthropic/claude-sonnet-4-6",
    });
  });

  it("falls back to the default model", () => {
    setByok("test-key", "");
    expect(getByok()?.model).toBe(DEFAULT_BYOK_MODEL);
  });

  it("forgets the key when cleared", () => {
    setByok("test-key", DEFAULT_BYOK_MODEL);
    clearByok();
    expect(byokHeaders()).toEqual({});
  });
});
