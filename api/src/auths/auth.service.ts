import { betterAuth } from "better-auth";
import { firestoreAdapter } from 'better-auth-firestore';
import { db } from "../database/firebase.service";

export const authService = betterAuth({
    database: firestoreAdapter({ firestore: db }),
    secret: process.env.BETTER_AUTH_SECRET!,
    baseURL: process.env.BETTER_AUTH_URL!,
    trustedOrigins: [
        "http://localhost:3000", 
        "http://localhost:5173",
        "https://mein-blogs-be.vercel.app",
        "https://mein-blogs.vercel.app"
    ],

    advanced: {
        cookies: {
            session_token: {
                attributes: {
                    secure: process.env.NODE_ENV === "production",
                    httpOnly: true,  
                    sameSite: "lax", 
                }
            }
        }
    },

    databaseHooks: {
        user: {
            create: {
                after: async (user) => {
                    if (user && user.id) {
                        await db.collection("users")
                        .doc(user.id)
                        .update({ id: user.id })
                    }
                }
            }
        },
        session: {
            delete: {
                after: async (session) => {
                    if (session && session.id) {
                        await db.collection("sessions")
                        .doc(session.id)
                        .delete();
                    }
                }
            }
        }
    },

    emailAndPassword: {
        enabled: true,
        minPasswordLength: 8,
        maxPasswordLength: 128
    },

    session: {
        expiresIn: 60 * 60 * 24 * 7,
        updateAge: 60 * 60 * 24,
        cookieCache: {
            enabled: true,
            maxAge: 60 * 5
        }
    },

    user: {
        additionalFields: {
            description: { type: "string", required: true },
            image_public_id: { type: "string", required: true },
            image_filename: { type: "string", required: true },
            image_filetype: { type: "string", required: true },
            image_resource_type: { type: "string", required: true }
        }
    }
});