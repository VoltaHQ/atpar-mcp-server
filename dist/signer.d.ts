/**
 * Derives a 32-byte signing key from a base64-encoded secret using HKDF-SHA256.
 * Matches the Go implementation: hkdf.New(sha256.New, secretBytes, nil, []byte("volta-api-key-signing"))
 */
export declare function deriveSigningKey(secretBase64: string): Promise<Buffer>;
/**
 * Signs an API request using HMAC-SHA256 with an HKDF-derived key.
 * Returns the authentication headers required by the Volta API.
 */
export declare function sign(signingKey: Buffer, publicKey: string, method: string, path: string, body: string, timestamp?: string): Record<string, string>;
