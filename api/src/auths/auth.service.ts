import { betterAuth } from "better-auth";
import { firestoreAdapter } from 'better-auth-firestore';
import { db } from "../database/firebase.service";

export const authService = betterAuth({
    database: firestoreAdapter({ firestore: db }),
    secret: import.meta.env.BETTER_AUTH_SECRET,
    baseURL: import.meta.env.BETTER_AUTH_URL,
    trustedOrigins: [
        "http://localhost:3000", 
        "http://localhost:5173",
        "https://mein-blogs-be.vercel.app",
        "https://mein-blogs.vercel.app"
    ],

    advanced: {
        database: {
            generateId: false
        },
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
        session: {
            delete: {
                after: async (session) => {
                    if (session && session.id) {
                        const userSession = db.collection("sessions")
                        await userSession.doc(session.id).delete();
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

export async function validateSessionFromToken(token: string) {
    if (!token) return null;

    const headers = new Headers();
    headers.set('cookie', `better-auth.session_token=${token}`);
        
    const session = await authService.api.getSession({ headers });
    return session;
}