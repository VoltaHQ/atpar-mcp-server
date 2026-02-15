#!/usr/bin/env node
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { VoltaClient } from "./client.js";
import { createServer } from "./server.js";
const apiKey = process.env.VT_API_KEY;
const apiSecret = process.env.VT_API_SECRET;
const apiURL = process.env.VT_API_URL ?? "https://api.solidusx.io";
if (!apiKey || !apiSecret) {
    console.error("error: VT_API_KEY and VT_API_SECRET are required");
    process.exit(1);
}
const client = new VoltaClient(apiURL, apiKey, apiSecret);
const server = createServer(client);
const transport = new StdioServerTransport();
await server.connect(transport);
//# sourceMappingURL=index.js.map