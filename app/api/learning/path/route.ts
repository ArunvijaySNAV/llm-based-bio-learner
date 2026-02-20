import { NextRequest, NextResponse } from "next/server"
import { currentUser } from "@clerk/nextjs/server"
import { generateAdaptivePath } from "@/lib/learning/adaptive-path"
import { db } from "@/lib/db"
import { users, learningPaths } from "@/lib/db/schema"
import { eq } from "drizzle-orm"

export async function GET(request: NextRequest) {
  try {
    const user = await currentUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get user from database
    let dbUser = await db.query.users.findFirst({
      where: (users, { eq }) => eq(users.clerkId, user.id),
    })

    if (!dbUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    const searchParams = request.nextUrl.searchParams
    const interests = searchParams.get("interests")?.split(",") || []
    const targetTopics = searchParams.get("topics")?.split(",") || []
    const maxModules = parseInt(searchParams.get("maxModules") || "5")

    // Generate adaptive path
    const path = await generateAdaptivePath({
      userId: dbUser.id,
      interests,
      targetTopics,
      maxModules,
    })

    // Check if path exists in database
    const existingPath = await db.query.learningPaths.findFirst({
      where: (learningPaths, { eq }) => eq(learningPaths.userId, dbUser.id),
    })

    if (existingPath) {
      // Update existing path
      await db
        .update(learningPaths)
        .set({
          path: path.modules,
          currentModuleIndex: path.currentModuleIndex,
          updatedAt: new Date(),
        })
        .where(eq(learningPaths.id, existingPath.id))
    } else {
      // Create new path
      await db.insert(learningPaths).values({
        userId: dbUser.id,
        path: path.modules,
        currentModuleIndex: path.currentModuleIndex,
      })
    }

    return NextResponse.json({ path })
  } catch (error) {
    console.error("Error in learning path API:", error)
    return NextResponse.json(
      { error: "Failed to generate learning path" },
      { status: 500 }
    )
  }
}
