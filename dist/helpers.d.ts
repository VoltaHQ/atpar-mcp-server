import { CallToolResult } from "@modelcontextprotocol/sdk/types.js";
/**
 * Wraps a tool handler to catch errors and return { isError: true } instead of throwing.
 * Matches the Go pattern where all tool handlers return errors via result text.
 */
export declare function callTool<T>(fn: (args: T) => Promise<string>): (args: T) => Promise<CallToolResult>;
