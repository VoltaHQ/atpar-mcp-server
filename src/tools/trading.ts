import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { VoltaClient } from "../client.js";
import { callTool } from "../helpers.js";

export function registerTradingTools(
  server: McpServer,
  client: VoltaClient,
): void {
  server.tool(
    "place_order",
    "Place a new order (market, limit, or swap)",
    {
      portfolioId: z.string().describe("Portfolio ID"),
      instrument: z
        .string()
        .describe("Instrument symbol (e.g. btc/usd.spot)"),
      side: z.enum(["BUY", "SELL"]).describe("Order side"),
      size: z.string().describe("Order size as decimal string"),
      type: z
        .enum(["MARKET", "LIMIT", "SWAP"])
        .describe("Order type"),
      price: z
        .string()
        .optional()
        .describe("Limit price (required for LIMIT orders)"),
      timeInForce: z
        .enum(["IOC", "GTC"])
        .optional()
        .describe("Time in force"),
    },
    callTool(
      async ({ portfolioId, instrument, side, size, type, price, timeInForce }) => {
        const body: Record<string, string> = {
          instrument,
          side,
          size,
          type,
        };
        if (price) body.price = price;
        if (timeInForce) body.timeInForce = timeInForce;
        return await client.doJSON(
          "POST",
          `/api/v1/portfolios/${portfolioId}/orders`,
          body,
        );
      },
    ),
  );

  server.tool(
    "get_order",
    "Get details of a specific order",
    {
      portfolioId: z.string().describe("Portfolio ID"),
      orderId: z.string().describe("Order ID"),
    },
    callTool(async ({ portfolioId, orderId }) => {
      return await client.doJSON(
        "GET",
        `/api/v1/portfolios/${portfolioId}/orders/${orderId}`,
      );
    }),
  );

  server.tool(
    "list_orders",
    "List orders for a portfolio",
    {
      portfolioId: z.string().describe("Portfolio ID"),
      limit: z.number().optional().describe("Max results to return"),
      offset: z.number().optional().describe("Offset for pagination"),
      status: z
        .string()
        .optional()
        .describe("Filter by status (e.g. OPEN, FILLED, CANCELED)"),
    },
    callTool(async ({ portfolioId, limit, offset, status }) => {
      const params = new URLSearchParams();
      if (limit && limit > 0) params.set("limit", limit.toString());
      if (offset && offset > 0) params.set("offset", offset.toString());
      if (status) params.set("status", status);
      const qs = params.toString();
      const path = `/api/v1/portfolios/${portfolioId}/orders${qs ? `?${qs}` : ""}`;
      return await client.doJSON("GET", path);
    }),
  );

  server.tool(
    "cancel_order",
    "Cancel an open order",
    {
      portfolioId: z.string().describe("Portfolio ID"),
      orderId: z.string().describe("Order ID to cancel"),
    },
    callTool(async ({ portfolioId, orderId }) => {
      return await client.doJSON(
        "POST",
        `/api/v1/portfolios/${portfolioId}/orders/${orderId}/cancel`,
      );
    }),
  );

  server.tool(
    "get_order_fills",
    "Get fills (executions) for an order",
    {
      portfolioId: z.string().describe("Portfolio ID"),
      orderId: z.string().describe("Order ID"),
    },
    callTool(async ({ portfolioId, orderId }) => {
      return await client.doJSON(
        "GET",
        `/api/v1/portfolios/${portfolioId}/orders/${orderId}/fills`,
      );
    }),
  );
}
