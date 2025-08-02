import { createAuthClient } from "better-auth/client"

export const authClient = createAuthClient({
    baseURL: import.meta.env.VITE_API_URL || "https://api.senki.dev.openpromo.app",
    fetchOptions: {
        credentials: "include"
    }
})
