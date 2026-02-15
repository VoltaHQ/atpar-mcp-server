import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { VoltaClient } from "./client.js";
export declare const EXPECTED_TOOL_NAMES: readonly ["get_portfolios", "get_portfolio_assets", "get_deposit_address", "get_deposits", "get_portfolio_ledger", "place_order", "get_order", "list_orders", "cancel_order", "get_order_fills", "get_instruments", "get_prices", "get_candles", "get_swap_liquidity", "get_notifications", "get_unread_count"];
export declare const EXPECTED_RESOURCE_URIS: readonly ["atpar://instruments", "atpar://assets"];
/**
 * Creates and configures the MCP server with all tools and resources.
 */
export declare function createServer(client: VoltaClient): McpServer;
