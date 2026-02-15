import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { VoltaClient } from "../client.js";
import { callTool } from "../helpers.js";

export function registerPortfolioTools(
  server: McpServer,
  client: VoltaClient,
): void {
  server.tool(
    "get_portfolios",
    "List all portfolios for the authenticated user",
    {},
    callTool(async () => {
      return await client.doJSON("GET", "/api/v1/portfolios");
    }),
  );

  server.tool(
    "get_portfolio_assets",
    "Get asset balances for a portfolio",
    { portfolioId: z.string().describe("Portfolio ID") },
    callTool(async ({ portfolioId }) => {
      return await client.doJSON(
        "GET",
        `/api/v1/portfolios/${portfolioId}/assets`,
      );
    }),
  );

  server.tool(
    "get_deposit_address",
    "Get the deposit address for a portfolio",
    {
      portfolioId: z.string().describe("Portfolio ID"),
      chain: z
        .string()
        .default("ethereum")
        .describe("Blockchain (default: ethereum)"),
      network: z
        .string()
        .default("mainnet")
        .describe("Network (default: mainnet)"),
    },
    callTool(async ({ portfolioId, chain, network }) => {
      const params = new URLSearchParams({ chain, network });
      return await client.doJSON(
        "GET",
        `/api/v1/portfolios/${portfolioId}/deposit-address?${params}`,
      );
    }),
  );

  server.tool(
    "get_deposits",
    "List deposits for a portfolio",
    {
      portfolioId: z.string().describe("Portfolio ID"),
      limit: z.number().optional().describe("Max results to return"),
      offset: z.number().optional().describe("Offset for pagination"),
    },
    callTool(async ({ portfolioId, limit, offset }) => {
      const params = new URLSearchParams();
      if (limit && limit > 0) params.set("limit", limit.toString());
      if (offset && offset > 0) params.set("offset", offset.toString());
      const qs = params.toString();
      const path = `/api/v1/portfolios/${portfolioId}/deposits${qs ? `?${qs}` : ""}`;
      return await client.doJSON("GET", path);
    }),
  );

  server.tool(
    "get_portfolio_ledger",
    "Get ledger entries for a portfolio",
    {
      portfolioId: z.string().describe("Portfolio ID"),
      limit: z.number().optional().describe("Max results to return"),
      offset: z.number().optional().describe("Offset for pagination"),
    },
    callTool(async ({ portfolioId, limit, offset }) => {
      const params = new URLSearchParams();
      if (limit && limit > 0) params.set("limit", limit.toString());
      if (offset && offset > 0) params.set("offset", offset.toString());
      const qs = params.toString();
      const path = `/api/v1/portfolios/${portfolioId}/ledger${qs ? `?${qs}` : ""}`;
      return await client.doJSON("GET", path);
    }),
  );
}
