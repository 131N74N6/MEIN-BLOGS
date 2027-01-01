import { Elysia } from "elysia";
import { cors } from "@elysiajs/cors";
import blogRouters from "./blogs/blog.router.js";
import commentRouters from "./comments/comment.router.js";
import relationsRouters from "./relations/relation.router.js";
import viewerRouters from "./viewers/viewer.router.js";
import userRouters from "./users/user.router.js";
import { setupErrorHandler } from "./cores/error.core.js";
import { v2 } from "cloudinary";
import userChatRouters from "./user_chats/user_chat.router.js";
import { authService } from "./auths/auth.service.js";
import { node } from "@elysiajs/node";

const port = process.env.PORT || 3000;

v2.config({
    api_key: process.env.CLOUDINARY_API_KEY!,
    api_secret: process.env.CLOUDINARY_API_SECRET!,
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME!
});

const app = new Elysia({ adapter: node() })
.use(setupErrorHandler)
.use(cors({
    credentials: true,
    origin: [
        "http://localhost:3000",
        "http://localhost:5173",
        "https://mein-blogs-be-xi.vercel.app",
        "https://mein-blogs.vercel.app"
    ]
}))
.mount(authService.handler)
.use(blogRouters)
.use(commentRouters)
.use(relationsRouters)
.use(viewerRouters)
.use(userChatRouters)
.use(userRouters)
.get("/", () => "Hello, this is Elysia")
.get("/api", () => "Elysia API is ready")
.get("/api/v1", () => "Elysia API version: 1");

if (process.env.NODE_ENV !== "production") {
    app.listen(port, () => console.log(`🦊 Elysia is running at http://localhost:${port}`));
}

export default app;