import { NextRequest, NextResponse } from "next/server"
import { currentUser } from "@clerk/nextjs/server"
import { trackEvent } from "@/lib/analytics/tracker"
import { db } from "@/lib/db"
import { users } from "@/lib/db/schema"

export async function POST(request: NextRequest) {
  try {
    const user = await currentUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { eventType, eventData } = body

    if (!eventType) {
      return NextResponse.json(
        { error: "eventType is required" },
        { status: 400 }
      )
    }

    // Get user from database
    let dbUser = await db.query.users.findFirst({
      where: (users, { eq }) => eq(users.clerkId, user.id),
    })

    if (!dbUser) {
      const [newUser] = await db
        .insert(users)
        .values({
          clerkId: user.id,
          email: user.emailAddresses[0]?.emailAddress || "",
        })
        .returning()
      dbUser = newUser
    }

    // Track event
    await trackEvent(dbUser.id, eventType, eventData)

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error tracking analytics:", error)
    return NextResponse.json(
      { error: "Failed to track event" },
      { status: 500 }
    )
  }
}
