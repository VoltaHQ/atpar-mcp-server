import { CallToolResult } from "@modelcontextprotocol/sdk/types.js";

/**
 * Wraps a tool handler to catch errors and return { isError: true } instead of throwing.
 * Matches the Go pattern where all tool handlers return errors via result text.
 */
export function callTool<T>(
  fn: (args: T) => Promise<string>,
): (args: T) => Promise<CallToolResult> {
  return async (args: T): Promise<CallToolResult> => {
    try {
      const result = await fn(args);
      return { content: [{ type: "text", text: result }] };
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      return { content: [{ type: "text", text: message }], isError: true };
    }
  };
}
