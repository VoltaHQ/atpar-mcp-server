import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { VoltaClient } from "./client.js";
import { registerPortfolioTools } from "./tools/portfolio.js";
import { registerTradingTools } from "./tools/trading.js";
import { registerMarketDataTools } from "./tools/market-data.js";
import { registerNotificationTools } from "./tools/notifications.js";
import { registerResources } from "./resources/index.js";

export const EXPECTED_TOOL_NAMES = [
  "get_portfolios",
  "get_portfolio_assets",
  "get_deposit_address",
  "get_deposits",
  "get_portfolio_ledger",
  "place_order",
  "get_order",
  "list_orders",
  "cancel_order",
  "get_order_fills",
  "get_instruments",
  "get_prices",
  "get_candles",
  "get_swap_liquidity",
  "get_notifications",
  "get_unread_count",
] as const;

export const EXPECTED_RESOURCE_URIS = [
  "atpar://instruments",
  "atpar://assets",
] as const;

/**
 * Creates and configures the MCP server with all tools and resources.
 */
export function createServer(client: VoltaClient): McpServer {
  const server = new McpServer(
    {
      name: "atpar-trading",
      version: "1.0.0",
    },
    {
      instructions:
        "At Par Trading API \u2014 trade crypto, manage portfolios, and access market data. " +
        "Use get_portfolios first to find your portfolio ID, then use it with other tools.",
    },
  );

  registerPortfolioTools(server, client);
  registerTradingTools(server, client);
  registerMarketDataTools(server, client);
  registerNotificationTools(server, client);
  registerResources(server, client);

  return server;
}
