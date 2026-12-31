import { Elysia } from "elysia";
import { authService } from "./auth.service.js";
import { BlogApiError } from "../cores/error.core.js";

export const authMiddleware = (app: Elysia) => {
    return app.derive(async ({ request }) => {
        const session = await authService.api.getSession({ headers: request.headers });
        if (!session) throw new BlogApiError(401, 'Unauthorized');
        return { user: session.user };
    });
}