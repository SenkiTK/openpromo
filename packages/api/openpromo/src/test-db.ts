import { db } from "../../../core/src/drizzle"
import { user, workspace, connectedAccount } from "../../../core/src/drizzle/db/schema"
import { eq } from "drizzle-orm"

async function testDatabaseOperations() {
    console.log('🚀 Starting database test operations...')
    
    try {
        // 1. Create an example user
        console.log('📝 Creating example user...')
        const exampleUser = {
            email: 'test@example.com',
            fullName: 'Test User',
        }
        
        // Check if user already exists
        const existingUser = await db.select().from(user).where(eq(user.email, exampleUser.email)).limit(1)
        
        let userId: number
        if (existingUser.length > 0) {
            console.log('👤 User already exists:', existingUser[0])
            userId = existingUser[0].userId
        } else {
            const insertResult = await db.insert(user).values(exampleUser)
            userId = Number(insertResult.insertId)
            console.log('✅ Created new user with ID:', userId)
            
            // Fetch the created user
            const [newUser] = await db.select().from(user).where(eq(user.userId, userId)).limit(1)
            console.log('👤 New user details:', newUser)
        }
        
        // 2. Create an example workspace for the user
        console.log('🏢 Creating example workspace...')
        const exampleWorkspace = {
            name: 'Test Workspace',
            ownerId: userId,
        }
        
        // Check if workspace already exists
        const existingWorkspace = await db.select().from(workspace).where(eq(workspace.ownerId, userId)).limit(1)
        
        let workspaceId: number
        if (existingWorkspace.length > 0) {
            console.log('🏢 Workspace already exists:', existingWorkspace[0])
            workspaceId = existingWorkspace[0].workspaceId
        } else {
            const workspaceResult = await db.insert(workspace).values(exampleWorkspace)
            workspaceId = Number(workspaceResult.insertId)
            console.log('✅ Created new workspace with ID:', workspaceId)
            
            // Fetch the created workspace
            const [newWorkspace] = await db.select().from(workspace).where(eq(workspace.workspaceId, workspaceId)).limit(1)
            console.log('🏢 New workspace details:', newWorkspace)
        }
        
        // 3. Create an example connected account (simulating GitHub connection)
        console.log('🔗 Creating example connected account...')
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
        
        if (existingConnection.length > 0) {
            console.log('🔗 Connected account already exists:', existingConnection[0])
        } else {
            await db.insert(connectedAccount).values(exampleConnectedAccount)
            console.log('✅ Created new connected account')
            
            // Fetch the created connected account
            const [newConnection] = await db.select().from(connectedAccount)
                .where(eq(connectedAccount.workspaceId, workspaceId))
                .limit(1)
            console.log('🔗 New connected account details:', {
                ...newConnection,
                encryptedAccessToken: 'JSON token data (hidden for security)'
            })
        }
        
        // 4. Test reading all data
        console.log('📊 Reading all test data...')
        const allUsers = await db.select().from(user).limit(5)
        const allWorkspaces = await db.select().from(workspace).limit(5)
        const allConnections = await db.select().from(connectedAccount).limit(5)
        
        console.log(`📈 Database summary:`)
        console.log(`   - Users: ${allUsers.length}`)
        console.log(`   - Workspaces: ${allWorkspaces.length}`)
        console.log(`   - Connected Accounts: ${allConnections.length}`)
        
        console.log('🎉 Database test completed successfully!')
        
        return {
            success: true,
            data: {
                userId,
                workspaceId,
                userEmail: exampleUser.email,
                workspaceName: exampleWorkspace.name
            }
        }
        
    } catch (error) {
        console.error('❌ Database test failed:', error)
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error'
        }
    }
}

// Run the test if this file is executed directly
if (require.main === module) {
    testDatabaseOperations()
        .then((result) => {
            console.log('Test result:', result)
            process.exit(result.success ? 0 : 1)
        })
        .catch((error) => {
            console.error('Unexpected error:', error)
            process.exit(1)
        })
}

export { testDatabaseOperations }
