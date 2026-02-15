import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { VoltaClient } from "../client.js";
import { callTool } from "../helpers.js";

export function registerMarketDataTools(
  server: McpServer,
  client: VoltaClient,
): void {
  server.tool(
    "get_instruments",
    "List all available trading instruments with tick sizes and min order sizes",
    {},
    callTool(async () => {
      return await client.doJSON("GET", "/api/v1/instruments");
    }),
  );

  server.tool(
    "get_prices",
    "Get current prices for all instruments",
    {},
    callTool(async () => {
      return await client.doJSON("GET", "/api/v1/marketdata/prices");
    }),
  );

  server.tool(
    "get_candles",
    "Get OHLCV candlestick data for an instrument",
    {
      instrument: z
        .string()
        .describe("Instrument symbol (e.g. btc/usd.spot)"),
      interval: z
        .string()
        .describe("Candle interval (e.g. 1m, 5m, 1h, 1d)"),
      from: z
        .string()
        .optional()
        .describe("Start time (RFC3339 or Unix timestamp)"),
      to: z
        .string()
        .optional()
        .describe("End time (RFC3339 or Unix timestamp)"),
    },
    callTool(async ({ instrument, interval, from, to }) => {
      const params = new URLSearchParams({ instrument, interval });
      if (from) params.set("from", from);
      if (to) params.set("to", to);
      return await client.doJSON(
        "GET",
        `/api/v1/marketdata/candles?${params}`,
      );
    }),
  );

  server.tool(
    "get_swap_liquidity",
    "Get available swap liquidity and pricing",
    {},
    callTool(async () => {
      return await client.doJSON("GET", "/api/v1/swap/liquidity");
    }),
  );
}
