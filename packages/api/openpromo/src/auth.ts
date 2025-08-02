import { betterAuth } from "better-auth"
import { drizzleAdapter } from "better-auth/adapters/drizzle"
import { db } from "../../../core/src/drizzle"
import { connectedAccount, user, workspace } from "../../../core/src/drizzle/db/schema"
import { eq, and } from "drizzle-orm"

export const auth = betterAuth({
    database: drizzleAdapter(db, {
        provider: "mysql",
    }),
    socialProviders: {
        github: { 
            clientId: process.env.GITHUB_CLIENT_ID as string,
            clientSecret: process.env.GITHUB_CLIENT_SECRET as string,
        }, 
    },
    session: {
        expiresIn: 60 * 60 * 24 * 7, // 7 days
        updateAge: 60 * 60 * 24, // 1 day
    },
    trustedOrigins: [
        "http://localhost:3000",
        "http://localhost:3001",
        "http://localhost:4321",
        "http://localhost:5173",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:3001",
        "http://127.0.0.1:4321",
        "http://127.0.0.1:5173",
    ],
    callbacks: {
        async signIn({ user: authUser, account, request }: any) {
            console.log('GitHub sign-in callback triggered', { authUser, account })
            
            if (account?.provider !== 'github') {
                return true
            }

            try {
                // Extract workspaceId from request (frontend should pass this)
                const url = new URL(request.url)
                const workspaceIdParam = url.searchParams.get('workspaceId')
                
                if (!workspaceIdParam) {
                    console.error('No workspaceId provided in GitHub login request')
                    return false
                }
                
                const workspaceId = Number(workspaceIdParam)
                console.log('Binding GitHub account to workspace:', workspaceId)

                // Verify workspace exists
                const targetWorkspace = await db.select().from(workspace).where(eq(workspace.workspaceId, workspaceId)).limit(1)
                
                if (targetWorkspace.length === 0) {
                    console.error('Workspace not found:', workspaceId)
                    return false
                }

                // Check if there is an existing user account
                let dbUser = await db.select().from(user).where(eq(user.email, authUser.email)).limit(1)
                
                if (dbUser.length === 0) {
                    // If not, create a new user account
                    const insertResult = await db.insert(user).values({
                        email: authUser.email,
                        fullName: authUser.name || authUser.email,
                    })
                    const newUserId = Number(insertResult.insertId)
                    const [newUser] = await db.select().from(user).where(eq(user.userId, newUserId)).limit(1)
                    dbUser = [newUser]
                    console.log('Created new user:', newUser)
                }

                const userId = dbUser[0].userId

                // Check if GitHub account is already connected to this workspace
                const existingConnection = await db.select().from(connectedAccount)
                    .where(and(
                        eq(connectedAccount.workspaceId, workspaceId),
                        eq(connectedAccount.platform, 'GITHUB'),
                        eq(connectedAccount.externalAccountId, account.providerAccountId)
                    ))
                    .limit(1)

                if (existingConnection.length === 0) {
                    // Create new GitHub connection record for the specified workspace
                    // Store both access_token and refresh_token (if available)
                    const tokenData = {
                        access_token: account.access_token || '',
                        refresh_token: account.refresh_token || '',
                        expires_at: account.expires_at || null,
                        token_type: account.token_type || 'bearer'
                    }
                    
                    const githubConnection = {
                        workspaceId: workspaceId,
                        platform: 'GITHUB' as const,
                        externalAccountId: account.providerAccountId,
                        accountName: authUser.name || authUser.email,
                        encryptedAccessToken: JSON.stringify(tokenData), // Store complete token info as JSON, should be encrypted in production
                    }

                    await db.insert(connectedAccount).values(githubConnection)
                    console.log('Created GitHub connected account for workspace:', { 
                        workspaceId, 
                        accountName: githubConnection.accountName,
                        hasRefreshToken: !!account.refresh_token 
                    })
                } else {
                    // Update existing connection's tokens
                    const tokenData = {
                        access_token: account.access_token || '',
                        refresh_token: account.refresh_token || '',
                        expires_at: account.expires_at || null,
                        token_type: account.token_type || 'bearer'
                    }
                    
                    await db.update(connectedAccount)
                        .set({
                            encryptedAccessToken: JSON.stringify(tokenData), // Store complete token info as JSON
                            accountName: authUser.name || authUser.email,
                        })
                        .where(eq(connectedAccount.accountId, existingConnection[0].accountId))
                    console.log('Updated existing GitHub connected account for workspace:', { 
                        workspaceId, 
                        hasRefreshToken: !!account.refresh_token 
                    })
                }

                return true
            } catch (error) {
                console.error('Error in GitHub sign-in callback:', error)
                return false
            }
        },
        
        async jwt({ token, account, user: authUser }: any) {
            // store basic user info in JWT
            if (account && authUser) {
                const dbUser = await db.select().from(user).where(eq(user.email, authUser.email)).limit(1)
                if (dbUser.length > 0) {
                    token.userId = dbUser[0].userId
                }
            }
            return token
        },
        
        async session({ session, token }: any) {
            // store user ID in session? if it needs...
            if (token.userId) {
                session.user.userId = token.userId as number
            }
            return session
        }
    }
})