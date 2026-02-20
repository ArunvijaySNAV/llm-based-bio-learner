import { NextRequest, NextResponse } from "next/server"
import { currentUser } from "@clerk/nextjs/server"
import { generateQuiz } from "@/lib/quiz/generator"
import { db } from "@/lib/db"
import { quizzes, users } from "@/lib/db/schema"
import { validateTopic, validateDifficulty, validateStudentLevel } from "@/lib/api/validation"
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

    const { topic, difficulty, educationLevel, numQuestions, moduleContent, moduleId } = body

    // --- Input validation ---
    const topicCheck = validateTopic(topic)
    if (!topicCheck.ok) {
      return NextResponse.json({ error: topicCheck.error }, { status: 400 })
    }

    const diffCheck = validateDifficulty(difficulty)
    if (!diffCheck.ok) {
      return NextResponse.json({ error: diffCheck.error }, { status: 400 })
    }

    const levelCheck = validateStudentLevel(educationLevel)
    if (!levelCheck.ok) {
      return NextResponse.json({ error: levelCheck.error }, { status: 400 })
    }

    const cleanTopic = String(topic).trim()

    // Clamp numQuestions to 3–10
    const safeNumQuestions = Math.min(10, Math.max(3, Number(numQuestions) || 5))

    // Get or create user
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

    // Generate quiz
    const quiz = await generateQuiz({
      topic: cleanTopic,
      difficulty: difficulty as any,
      educationLevel: educationLevel as any,
      numQuestions: safeNumQuestions,
      moduleContent: typeof moduleContent === "string" ? moduleContent : undefined,
    })

    // Store in database
    const [savedQuiz] = await db
      .insert(quizzes)
      .values({
        userId: dbUser.id,
        moduleId: moduleId || null,
        title: quiz.title,
        topic: quiz.topic,
        difficulty: quiz.difficulty,
        questions: quiz.questions,
      })
      .returning()

    // Track analytics (fire-and-forget)
    trackEvent(dbUser.id, "quiz_started", {
      quizId: savedQuiz.id,
      topic: cleanTopic,
      difficulty: difficulty || "intermediate",
    }).catch(() => { })

    return NextResponse.json({
      quiz: {
        ...quiz,
        id: savedQuiz.id,
      },
    })
  } catch (error: any) {
    console.error("Error in quiz generation API:", error)
    const message =
      error?.message?.includes("safety") || error?.message?.includes("unsafe")
        ? "This topic cannot be quizzed for safety reasons. Please choose an educational biotechnology topic."
        : "Failed to generate quiz. Please try again."
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
