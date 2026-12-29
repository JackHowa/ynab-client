import { createHash } from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { authorizeUrl, pkce } from "@/lib/oauth";
import { seal, unseal } from "@/lib/session";

const session = { accessToken: "access", refreshToken: "refresh", expiresAt: 123 };

describe("session cookie", () => {
  beforeEach(() => vi.stubEnv("SESSION_SECRET", "test-secret"));

  it("round-trips without exposing the tokens", () => {
    const sealed = seal(session);
    expect(unseal(sealed)).toEqual(session);
    expect(Buffer.from(sealed.split(".")[2], "base64url").toString()).not.toContain("access");
  });

  it("rejects a tampered value", () => {
    const [iv, tag, data] = seal(session).split(".");
    const bytes = Buffer.from(data, "base64url");
    bytes[0] ^= 1;
    expect(unseal([iv, tag, bytes.toString("base64url")].join("."))).toBeNull();
  });

  it("rejects a value sealed with another secret, and junk", () => {
    const sealed = seal(session);
    vi.stubEnv("SESSION_SECRET", "different-secret");
    expect(unseal(sealed)).toBeNull();
    expect(unseal("junk")).toBeNull();
    expect(unseal(undefined)).toBeNull();
  });
});

describe("OAuth", () => {
  it("derives the PKCE challenge from the verifier with SHA-256", () => {
    const { verifier, challenge } = pkce();
    expect(challenge).toBe(createHash("sha256").update(verifier).digest("base64url"));
  });

  it("only ever asks YNAB for read-only access", () => {
    vi.stubEnv("YNAB_CLIENT_ID", "client");
    vi.stubEnv("YNAB_CLIENT_SECRET", "do-not-leak");
    const url = authorizeUrl("http://localhost:3000", "state", "challenge");
    const params = new URL(url).searchParams;
    expect(params.get("scope")).toBe("read-only");
    expect(params.get("code_challenge_method")).toBe("S256");
    expect(url).not.toContain("do-not-leak");
  });
});
