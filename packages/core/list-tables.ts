#!/usr/bin/env tsx

/**
 * Test script to list all table names in the database
 * This script requires SST environment to be available
 * 
 * Usage:
 * - Make sure you're in the SST environment
 * - Run: npx tsx packages/core/list-tables.ts
 */

import { db } from "./src/drizzle/index";
import { sql } from "drizzle-orm";

async function listAllTables() {
  try {
    console.log("🔍 Connecting to database...");
    
    // Query to get all table names from the current database
    const result = await db.execute(sql`
      SELECT TABLE_NAME 
      FROM INFORMATION_SCHEMA.TABLES 
      WHERE TABLE_SCHEMA = DATABASE()
      ORDER BY TABLE_NAME
    `);
    
    console.log("\n📋 Tables found in the database:");
    console.log("================================");
    
    if (result.rows.length === 0) {
      console.log("No tables found in the database.");
    } else {
      result.rows.forEach((row: any, index: number) => {
        console.log(`${index + 1}. ${row.TABLE_NAME}`);
      });
    }
    
    console.log(`\n✅ Total tables: ${result.rows.length}`);
    
  } catch (error) {
    console.error("❌ Error listing tables:", error);
    
    if (error instanceof Error) {
      if (error.message.includes("Resource.Database")) {
        console.error("\n💡 Make sure you're running this in the SST environment:");
        console.error("   - Run 'sst dev' first");
        console.error("   - Or run 'sst shell' and then execute this script");
      }
    }
    
    process.exit(1);
  }
}

// Alternative method using Drizzle's introspection (if available)
async function listTablesAlternative() {
  try {
    console.log("\n🔍 Alternative method - Using SHOW TABLES...");
    
    const result = await db.execute(sql`SHOW TABLES`);
    
    console.log("\n📋 Tables (alternative method):");
    console.log("===============================");
    
    result.rows.forEach((row: any, index: number) => {
      // The column name varies by MySQL version, so we get the first value
      const tableName = Object.values(row)[0];
      console.log(`${index + 1}. ${tableName}`);
    });
    
  } catch (error) {
    console.error("❌ Alternative method failed:", error);
  }
}

async function main() {
  console.log("🚀 Starting table listing script...");
  console.log("This script requires SST environment to be active.\n");
  
  await listAllTables();
  await listTablesAlternative();
  
  console.log("\n🎉 Script completed!");
}

// Run the script
if (require.main === module) {
  main().catch((error) => {
    console.error("💥 Unhandled error:", error);
    process.exit(1);
  });
}

export { listAllTables, listTablesAlternative };
