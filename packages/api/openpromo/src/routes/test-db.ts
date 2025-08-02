import { Hono } from 'hono'
import { db } from "../../../../core/src/drizzle"
import { user, workspace, connectedAccount } from "../../../../core/src/drizzle/db/schema"
import { eq } from "drizzle-orm"

const testDbRouter = new Hono()

// Test database operations via API endpoint
testDbRouter.post('/create-example-user', async (c) => {
    try {
        console.log('🚀 Creating example user via API...')
        
        // 1. Create an example user
        const exampleUser = {
            email: 'test@example.com',
            fullName: 'Test User',
        }
        
        // Check if user already exists
        const existingUser = await db.select().from(user).where(eq(user.email, exampleUser.email)).limit(1)
        
        let userId: number
        let userCreated = false
        
        if (existingUser.length > 0) {
            console.log('👤 User already exists:', existingUser[0])
            userId = existingUser[0].userId
        } else {
            const insertResult = await db.insert(user).values(exampleUser)
            userId = Number(insertResult.insertId)
            userCreated = true
            console.log('✅ Created new user with ID:', userId)
        }
        
        // 2. Create an example workspace for the user
        const exampleWorkspace = {
            name: 'Test Workspace',
            ownerId: userId,
        }
        
        // Check if workspace already exists
        const existingWorkspace = await db.select().from(workspace).where(eq(workspace.ownerId, userId)).limit(1)
        
        let workspaceId: number
        let workspaceCreated = false
        
        if (existingWorkspace.length > 0) {
            console.log('🏢 Workspace already exists:', existingWorkspace[0])
            workspaceId = existingWorkspace[0].workspaceId
        } else {
            const workspaceResult = await db.insert(workspace).values(exampleWorkspace)
            workspaceId = Number(workspaceResult.insertId)
            workspaceCreated = true
            console.log('✅ Created new workspace with ID:', workspaceId)
        }
        
        // 3. Create an example connected account (simulating GitHub connection)
        const exampleConnectedAccount = {
            workspaceId: workspaceId,
            platform: 'GITHUB' as const,
            externalAccountId: 'github_test_123',
            accountName: 'test-github-user',
            encryptedAccessToken: JSON.stringify({
                access_token: 'fake_access_token_for_testing',
                refresh_token: 'fake_refresh_token_for_testing',
                expires_at: Date.now() + 3600000, // 1 hour from now
                token_type: 'bearer'
            }),
        }
        
        // Check if connected account already exists
        const existingConnection = await db.select().from(connectedAccount)
            .where(eq(connectedAccount.workspaceId, workspaceId))
            .limit(1)
        
        let connectionCreated = false
        if (existingConnection.length === 0) {
            await db.insert(connectedAccount).values(exampleConnectedAccount)
            connectionCreated = true
            console.log('✅ Created new connected account')
        }
        
        // 4. Get summary data
        const allUsers = await db.select().from(user).limit(10)
        const allWorkspaces = await db.select().from(workspace).limit(10)
        const allConnections = await db.select().from(connectedAccount).limit(10)
        
        return c.json({
            success: true,
            message: 'Database test completed successfully!',
            data: {
                userId,
                workspaceId,
                userEmail: exampleUser.email,
                workspaceName: exampleWorkspace.name,
                created: {
                    user: userCreated,
                    workspace: workspaceCreated,
                    connection: connectionCreated
                },
                summary: {
                    totalUsers: allUsers.length,
                    totalWorkspaces: allWorkspaces.length,
                    totalConnections: allConnections.length
                },
                users: allUsers.map(u => ({ id: u.userId, email: u.email, name: u.fullName })),
                workspaces: allWorkspaces.map(w => ({ id: w.workspaceId, name: w.name, ownerId: w.ownerId })),
                connections: allConnections.map(c => ({ 
                    id: c.accountId, 
                    platform: c.platform, 
                    accountName: c.accountName,
                    workspaceId: c.workspaceId 
                }))
            }
        })
        
    } catch (error) {
        console.error('❌ Database test failed:', error)
        return c.json({
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error',
            message: 'Database test failed'
        }, 500)
    }
})

// Get database summary
testDbRouter.get('/summary', async (c) => {
    try {
        const allUsers = await db.select().from(user).limit(10)
        const allWorkspaces = await db.select().from(workspace).limit(10)
        const allConnections = await db.select().from(connectedAccount).limit(10)
        
        return c.json({
            success: true,
            summary: {
                totalUsers: allUsers.length,
                totalWorkspaces: allWorkspaces.length,
                totalConnections: allConnections.length
            },
            data: {
                users: allUsers.map(u => ({ id: u.userId, email: u.email, name: u.fullName })),
                workspaces: allWorkspaces.map(w => ({ id: w.workspaceId, name: w.name, ownerId: w.ownerId })),
                connections: allConnections.map(c => ({ 
                    id: c.accountId, 
                    platform: c.platform, 
                    accountName: c.accountName,
                    workspaceId: c.workspaceId 
                }))
            }
        })
    } catch (error) {
        console.error('❌ Failed to get database summary:', error)
        return c.json({
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error'
        }, 500)
    }
})

export { testDbRouter }
