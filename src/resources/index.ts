import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { VoltaClient } from "../client.js";

export function registerResources(
  server: McpServer,
  client: VoltaClient,
): void {
  server.resource(
    "instruments",
    "atpar://instruments",
    {
      description:
        "Full list of trading instruments with tick sizes, min order sizes, and status",
      mimeType: "application/json",
    },
    async () => {
      const data = await client.doJSON("GET", "/api/v1/instruments");
      return {
        contents: [
          {
            uri: "atpar://instruments",
            mimeType: "application/json",
            text: data,
          },
        ],
      };
    },
  );

  server.resource(
    "assets",
    "atpar://assets",
    {
      description: "List of supported assets (currencies) on the platform",
      mimeType: "application/json",
    },
    async () => {
      const data = await client.doJSON("GET", "/api/v1/assets");
      return {
        contents: [
          {
            uri: "atpar://assets",
            mimeType: "application/json",
            text: data,
          },
        ],
      };
    },
  );
}
