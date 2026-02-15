/**
 * Wraps a tool handler to catch errors and return { isError: true } instead of throwing.
 * Matches the Go pattern where all tool handlers return errors via result text.
 */
export function callTool(fn) {
    return async (args) => {
        try {
            const result = await fn(args);
            return { content: [{ type: "text", text: result }] };
        }
        catch (err) {
            const message = err instanceof Error ? err.message : String(err);
            return { content: [{ type: "text", text: message }], isError: true };
        }
    };
}
//# sourceMappingURL=helpers.js.map