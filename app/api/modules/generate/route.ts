import { NextRequest, NextResponse } from "next/server"
import { currentUser } from "@clerk/nextjs/server"
import { generateLearningModule } from "@/lib/learning/module-generator"
import { db } from "@/lib/db"
import { learningModules, users } from "@/lib/db/schema"
import { validateTopic, validateStudentLevel, validateDifficulty, logSafetyEvent } from "@/lib/api/validation"
import { trackEvent } from "@/lib/analytics/tracker"

export async function POST(request: NextRequest) {
  try {
    const user = await currentUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Parse body safely
    let body: any
    try {
      body = await request.json()
    } catch {
      return NextResponse.json({ error: "Invalid request body." }, { status: 400 })
    }

    const { topic, studentLevel, interests, difficulty } = body

    // --- Input validation ---
    const topicCheck = validateTopic(topic)
    if (!topicCheck.ok) {
      // Log safety constraint if it was a blocked term (not just missing)
      if (topic && String(topic).trim().length >= 2) {
        logSafetyEvent(user.id, "blocked_topic", String(topic).trim()).catch(() => { })
      }
      return NextResponse.json({ error: topicCheck.error }, { status: 400 })
    }

    const levelCheck = validateStudentLevel(studentLevel || "undergrad")
    if (!levelCheck.ok) {
      return NextResponse.json({ error: levelCheck.error }, { status: 400 })
    }

    const diffCheck = validateDifficulty(difficulty)
    if (!diffCheck.ok) {
      return NextResponse.json({ error: diffCheck.error }, { status: 400 })
    }

    const cleanTopic = String(topic).trim()
    const cleanLevel = (studentLevel || "undergrad") as "school" | "undergrad" | "postgrad"

    // Get or create user in database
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

    // Generate module
    const module = await generateLearningModule({
      topic: cleanTopic,
      studentLevel: cleanLevel,
      interests: Array.isArray(interests) ? interests : [],
      difficulty: difficulty as any,
    })

    // Store in database
    const [savedModule] = await db
      .insert(learningModules)
      .values({
        userId: dbUser.id,
        title: module.title,
        topic: cleanTopic,
        summary: module.summary,
        objectives: module.objectives,
        content: { sections: module.sections },
        difficulty: difficulty || "intermediate",
        educationLevel: cleanLevel,
        sources: module.sources,
      })
      .returning()

    // Track analytics event (fire-and-forget)
    trackEvent(dbUser.id, "content_generated", {
      type: "module",
      topic: cleanTopic,
      level: cleanLevel,
    }).catch(() => { })

    return NextResponse.json({
      module: {
        ...module,
        id: savedModule.id,
      },
    })
  } catch (error: any) {
    console.error("Error in module generation API:", error)
    const message =
      error?.message?.includes("safety") || error?.message?.includes("unsafe")
        ? "This topic cannot be generated for safety reasons. Please choose an educational biotechnology topic."
        : "Failed to generate module. Please try again."
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
