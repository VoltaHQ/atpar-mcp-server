import { deriveSigningKey, sign } from "./signer.js";
export class VoltaClient {
    baseURL;
    publicKey;
    signingKey = null;
    secretBase64;
    constructor(baseURL, publicKey, secretBase64) {
        this.baseURL = baseURL;
        this.publicKey = publicKey;
        this.secretBase64 = secretBase64;
    }
    async getSigningKey() {
        if (!this.signingKey) {
            this.signingKey = await deriveSigningKey(this.secretBase64);
        }
        return this.signingKey;
    }
    /**
     * Execute a signed API request and return the raw JSON response.
     * Matches the Go Client.DoJSON method.
     */
    async doJSON(method, path, body) {
        const bodyStr = body != null ? JSON.stringify(body) : "";
        const signingKey = await this.getSigningKey();
        const headers = sign(signingKey, this.publicKey, method, path, bodyStr);
        const url = this.baseURL + path;
        const fetchHeaders = { ...headers };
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
                throw new Error(`API ${method} ${path} returned ${resp.status}: ${respBody}`);
            }
            return respBody;
        }
        finally {
            clearTimeout(timeout);
        }
    }
}
//# sourceMappingURL=client.js.map