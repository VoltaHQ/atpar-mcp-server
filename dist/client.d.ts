export declare class VoltaClient {
    private baseURL;
    private publicKey;
    private signingKey;
    private secretBase64;
    constructor(baseURL: string, publicKey: string, secretBase64: string);
    private getSigningKey;
    /**
     * Execute a signed API request and return the raw JSON response.
     * Matches the Go Client.DoJSON method.
     */
    doJSON(method: string, path: string, body?: unknown): Promise<string>;
}
