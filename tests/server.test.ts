import { describe, it, expect } from "vitest";
import { createServer, EXPECTED_TOOL_NAMES, EXPECTED_RESOURCE_URIS } from "../src/server.js";
import { VoltaClient } from "../src/client.js";

// Create a client with dummy credentials — we only test registration, not HTTP calls.
const client = new VoltaClient("http://localhost:8080", "vtk_test", "dGVzdA==");

describe("createServer", () => {
  it("creates a server instance", () => {
    const server = createServer(client);
    expect(server).toBeDefined();
  });
});

describe("EXPECTED_TOOL_NAMES", () => {
  it("contains exactly 16 tools", () => {
    expect(EXPECTED_TOOL_NAMES).toHaveLength(16);
  });

  it("contains all expected tool names", () => {
    const expected = [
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
    ];
    expect([...EXPECTED_TOOL_NAMES].sort()).toEqual(expected.sort());
  });
});

describe("EXPECTED_RESOURCE_URIS", () => {
  it("contains exactly 2 resources", () => {
    expect(EXPECTED_RESOURCE_URIS).toHaveLength(2);
  });

  it("contains instruments and assets", () => {
    expect(EXPECTED_RESOURCE_URIS).toContain("atpar://instruments");
    expect(EXPECTED_RESOURCE_URIS).toContain("atpar://assets");
  });
});
