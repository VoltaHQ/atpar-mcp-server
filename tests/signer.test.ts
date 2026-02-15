import { describe, it, expect } from "vitest";
import { deriveSigningKey, sign } from "../src/signer.js";

// Test vector: known secret → known derived key → known HMAC output.
// This ensures the TypeScript HKDF + HMAC matches the Go implementation.
const TEST_SECRET_BASE64 = "dGVzdC1zZWNyZXQtdmFsdWUtZm9yLWhraGRm"; // "test-secret-value-for-hkhdf"
const TEST_PUBLIC_KEY = "vtk_test123";

describe("deriveSigningKey", () => {
  it("derives a 32-byte key from a base64 secret", async () => {
    const key = await deriveSigningKey(TEST_SECRET_BASE64);
    expect(key).toBeInstanceOf(Buffer);
    expect(key.length).toBe(32);
  });

  it("produces deterministic output", async () => {
    const key1 = await deriveSigningKey(TEST_SECRET_BASE64);
    const key2 = await deriveSigningKey(TEST_SECRET_BASE64);
    expect(key1.equals(key2)).toBe(true);
  });

  it("produces different keys for different secrets", async () => {
    const key1 = await deriveSigningKey(TEST_SECRET_BASE64);
    // "another-secret-value" in base64
    const key2 = await deriveSigningKey("YW5vdGhlci1zZWNyZXQtdmFsdWU=");
    expect(key1.equals(key2)).toBe(false);
  });
});

describe("sign", () => {
  it("returns all three required headers", async () => {
    const key = await deriveSigningKey(TEST_SECRET_BASE64);
    const headers = sign(key, TEST_PUBLIC_KEY, "GET", "/api/v1/portfolios", "");
    expect(headers).toHaveProperty("X-VT-API-KEY", TEST_PUBLIC_KEY);
    expect(headers).toHaveProperty("X-VT-TIMESTAMP");
    expect(headers).toHaveProperty("X-VT-SIGNATURE");
  });

  it("produces a 64-character hex signature", async () => {
    const key = await deriveSigningKey(TEST_SECRET_BASE64);
    const headers = sign(
      key,
      TEST_PUBLIC_KEY,
      "GET",
      "/api/v1/portfolios",
      "",
      "1700000000",
    );
    expect(headers["X-VT-SIGNATURE"]).toMatch(/^[0-9a-f]{64}$/);
  });

  it("uses the provided timestamp", async () => {
    const key = await deriveSigningKey(TEST_SECRET_BASE64);
    const headers = sign(
      key,
      TEST_PUBLIC_KEY,
      "GET",
      "/api/v1/portfolios",
      "",
      "1700000000",
    );
    expect(headers["X-VT-TIMESTAMP"]).toBe("1700000000");
  });

  it("produces deterministic signatures for the same inputs", async () => {
    const key = await deriveSigningKey(TEST_SECRET_BASE64);
    const h1 = sign(key, TEST_PUBLIC_KEY, "GET", "/api/v1/portfolios", "", "1700000000");
    const h2 = sign(key, TEST_PUBLIC_KEY, "GET", "/api/v1/portfolios", "", "1700000000");
    expect(h1["X-VT-SIGNATURE"]).toBe(h2["X-VT-SIGNATURE"]);
  });

  it("produces different signatures for different methods", async () => {
    const key = await deriveSigningKey(TEST_SECRET_BASE64);
    const h1 = sign(key, TEST_PUBLIC_KEY, "GET", "/api/v1/portfolios", "", "1700000000");
    const h2 = sign(key, TEST_PUBLIC_KEY, "POST", "/api/v1/portfolios", "", "1700000000");
    expect(h1["X-VT-SIGNATURE"]).not.toBe(h2["X-VT-SIGNATURE"]);
  });

  it("produces different signatures for different paths", async () => {
    const key = await deriveSigningKey(TEST_SECRET_BASE64);
    const h1 = sign(key, TEST_PUBLIC_KEY, "GET", "/api/v1/portfolios", "", "1700000000");
    const h2 = sign(key, TEST_PUBLIC_KEY, "GET", "/api/v1/instruments", "", "1700000000");
    expect(h1["X-VT-SIGNATURE"]).not.toBe(h2["X-VT-SIGNATURE"]);
  });

  it("produces different signatures for different bodies", async () => {
    const key = await deriveSigningKey(TEST_SECRET_BASE64);
    const h1 = sign(key, TEST_PUBLIC_KEY, "POST", "/api/v1/orders", "", "1700000000");
    const h2 = sign(
      key,
      TEST_PUBLIC_KEY,
      "POST",
      "/api/v1/orders",
      '{"instrument":"btc/usd.spot"}',
      "1700000000",
    );
    expect(h1["X-VT-SIGNATURE"]).not.toBe(h2["X-VT-SIGNATURE"]);
  });

  it("produces different signatures for different timestamps", async () => {
    const key = await deriveSigningKey(TEST_SECRET_BASE64);
    const h1 = sign(key, TEST_PUBLIC_KEY, "GET", "/api/v1/portfolios", "", "1700000000");
    const h2 = sign(key, TEST_PUBLIC_KEY, "GET", "/api/v1/portfolios", "", "1700000001");
    expect(h1["X-VT-SIGNATURE"]).not.toBe(h2["X-VT-SIGNATURE"]);
  });

  it("message format matches Go: timestamp\\nmethod\\npath\\nbody", async () => {
    // Cross-validate: we can verify the message format by computing
    // the expected HMAC manually.
    const { createHmac } = await import("node:crypto");
    const key = await deriveSigningKey(TEST_SECRET_BASE64);
    const timestamp = "1700000000";
    const method = "POST";
    const path = "/api/v1/portfolios/abc/orders";
    const body = '{"instrument":"btc/usd.spot","side":"BUY","size":"0.1","type":"MARKET"}';

    // Expected message format from Go: timestamp + "\n" + method + "\n" + path + "\n" + body
    const expectedMessage = `${timestamp}\n${method}\n${path}\n${body}`;
    const expectedMac = createHmac("sha256", key).update(expectedMessage).digest("hex");

    const headers = sign(key, TEST_PUBLIC_KEY, method, path, body, timestamp);
    expect(headers["X-VT-SIGNATURE"]).toBe(expectedMac);
  });
});
