import { NextRequest, NextResponse } from "next/server"
import { currentUser } from "@clerk/nextjs/server"
import {
  getProgressOverTime,
  getTopicMastery,
  getWeakTopics,
  getOverallStats,
} from "@/lib/analytics/metrics"
import { db } from "@/lib/db"
import { users } from "@/lib/db/schema"

export async function GET(request: NextRequest) {
  try {
    const user = await currentUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get user from database
    const dbUser = await db.query.users.findFirst({
      where: (users, { eq }) => eq(users.clerkId, user.id),
    })

    if (!dbUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    const searchParams = request.nextUrl.searchParams
    const days = parseInt(searchParams.get("days") || "30")

    // Get all metrics
    const [progress, mastery, weakTopics, stats] = await Promise.all([
      getProgressOverTime(dbUser.id, days),
      getTopicMastery(dbUser.id),
      getWeakTopics(dbUser.id),
      getOverallStats(dbUser.id),
    ])

    return NextResponse.json({
      progress,
      mastery,
      weakTopics: weakTopics.map((t) => ({
        ...t,
        lastActivity: t.lastActivity instanceof Date
          ? t.lastActivity.toISOString()
          : t.lastActivity,
      })),
      stats,
    })
  } catch (error) {
    console.error("Error fetching analytics:", error)
    return NextResponse.json(
      { error: "Failed to fetch analytics" },
      { status: 500 }
    )
  }
}
