import { deriveSigningKey, sign } from "./signer.js";

export class VoltaClient {
  private baseURL: string;
  private publicKey: string;
  private signingKey: Buffer | null = null;
  private secretBase64: string;

  constructor(baseURL: string, publicKey: string, secretBase64: string) {
    this.baseURL = baseURL;
    this.publicKey = publicKey;
    this.secretBase64 = secretBase64;
  }

  private async getSigningKey(): Promise<Buffer> {
    if (!this.signingKey) {
      this.signingKey = await deriveSigningKey(this.secretBase64);
    }
    return this.signingKey;
  }

  /**
   * Execute a signed API request and return the raw JSON response.
   * Matches the Go Client.DoJSON method.
   */
  async doJSON(
    method: string,
    path: string,
    body?: unknown,
  ): Promise<string> {
    const bodyStr = body != null ? JSON.stringify(body) : "";
    const signingKey = await this.getSigningKey();
    const headers = sign(signingKey, this.publicKey, method, path, bodyStr);

    const url = this.baseURL + path;
    const fetchHeaders: Record<string, string> = { ...headers };
    if (body != null) {
      fetchHeaders["Content-Type"] = "application/json";
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30_000);

    try {
      const resp = await fetch(url, {
        method,
        headers: fetchHeaders,
        body: body != null ? bodyStr : undefined,
        signal: controller.signal,
      });

      const respBody = await resp.text();

      if (resp.status < 200 || resp.status >= 300) {
        throw new Error(
          `API ${method} ${path} returned ${resp.status}: ${respBody}`,
        );
      }

      return respBody;
    } finally {
      clearTimeout(timeout);
    }
  }
}
