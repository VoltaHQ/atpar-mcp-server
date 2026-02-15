import { createHmac } from "node:crypto";
import { hkdf } from "node:crypto";

const HKDF_INFO = "volta-api-key-signing";
const SIGNING_KEY_LENGTH = 32;

/**
 * Derives a 32-byte signing key from a base64-encoded secret using HKDF-SHA256.
 * Matches the Go implementation: hkdf.New(sha256.New, secretBytes, nil, []byte("volta-api-key-signing"))
 */
export async function deriveSigningKey(
  secretBase64: string,
): Promise<Buffer> {
  const secretBytes = Buffer.from(secretBase64, "base64");
  const derived = await new Promise<ArrayBuffer>((resolve, reject) => {
    hkdf(
      "sha256",
      secretBytes,
      Buffer.alloc(0), // salt: nil
      HKDF_INFO,
      SIGNING_KEY_LENGTH,
      (err, derivedKey) => {
        if (err) reject(err);
        else resolve(derivedKey);
      },
    );
  });
  return Buffer.from(derived);
}

/**
 * Signs an API request using HMAC-SHA256 with an HKDF-derived key.
 * Returns the authentication headers required by the Volta API.
 */
export function sign(
  signingKey: Buffer,
  publicKey: string,
  method: string,
  path: string,
  body: string,
  timestamp?: string,
): Record<string, string> {
  const ts = timestamp ?? Math.floor(Date.now() / 1000).toString();
  const message = `${ts}\n${method}\n${path}\n${body}`;
  const mac = createHmac("sha256", signingKey);
  mac.update(message);
  const signature = mac.digest("hex");
  return {
    "X-VT-API-KEY": publicKey,
    "X-VT-TIMESTAMP": ts,
    "X-VT-SIGNATURE": signature,
  };
}
