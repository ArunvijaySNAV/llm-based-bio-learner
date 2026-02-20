import { db } from "../lib/db"
import { ensureCollection } from "../lib/qdrant/collections"
import { sql } from "drizzle-orm"

async function setupDatabase() {
  try {
    console.log("Setting up databases...")
    
    // Ensure Qdrant collection exists
    console.log("Setting up Qdrant collection...")
    await ensureCollection()
    
    // PostgreSQL tables are created via migrations
    console.log("PostgreSQL schema will be managed via Drizzle migrations")
    console.log("Run: npm run db:push")
    
    console.log("Database setup complete!")
  } catch (error) {
    console.error("Error setting up database:", error)
    process.exit(1)
  }
}

setupDatabase()
