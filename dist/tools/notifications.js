import { z } from "zod";
import { callTool } from "../helpers.js";
export function registerNotificationTools(server, client) {
    server.tool("get_notifications", "Get notifications for the authenticated user", {
        limit: z.number().optional().describe("Max results to return"),
        offset: z.number().optional().describe("Offset for pagination"),
    }, callTool(async ({ limit, offset }) => {
        const params = new URLSearchParams();
        if (limit && limit > 0)
            params.set("limit", limit.toString());
        if (offset && offset > 0)
            params.set("offset", offset.toString());
        const qs = params.toString();
        const path = `/api/v1/notifications${qs ? `?${qs}` : ""}`;
        return await client.doJSON("GET", path);
    }));
    server.tool("get_unread_count", "Get the count of unread notifications", {}, callTool(async () => {
        return await client.doJSON("GET", "/api/v1/notifications/unread-count");
    }));
}
//# sourceMappingURL=notifications.js.map