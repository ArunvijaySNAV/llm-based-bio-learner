import { NextRequest, NextResponse } from "next/server"
import { currentUser } from "@clerk/nextjs/server"
import { evaluateQuiz } from "@/lib/quiz/evaluator"
import { db } from "@/lib/db"
import { quizAttempts, quizzes, users, progress } from "@/lib/db/schema"
import { eq } from "drizzle-orm"

export async function POST(request: NextRequest) {
  try {
    const user = await currentUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { quizId, answers, timeSpent, questions } = body

    if (!quizId || !answers || !questions) {
      return NextResponse.json(
        { error: "Quiz ID, answers, and questions are required" },
        { status: 400 }
      )
    }

    // Get user
    let dbUser = await db.query.users.findFirst({
      where: (users, { eq }) => eq(users.clerkId, user.id),
    })

    if (!dbUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    // Get quiz
    const quiz = await db.query.quizzes.findFirst({
      where: (quizzes, { eq }) => eq(quizzes.id, quizId),
    })

    if (!quiz) {
      return NextResponse.json({ error: "Quiz not found" }, { status: 404 })
    }

    // Evaluate quiz
    const result = await evaluateQuiz(questions, answers)

    // Store attempt
    const [attempt] = await db
      .insert(quizAttempts)
      .values({
        userId: dbUser.id,
        quizId,
        answers: answers.reduce((acc: Record<string, string>, a: { questionId: string; answer: string }) => {
          acc[a.questionId] = a.answer
          return acc
        }, {}),
        score: result.score,
        totalQuestions: result.totalQuestions,
        correctAnswers: result.correctAnswers,
        feedback: result.feedback,
        timeSpent: timeSpent || 0,
      })
      .returning()

    // Update progress
    const existingProgress = await db.query.progress.findFirst({
      where: (progress, { eq, and }) => and(
        eq(progress.userId, dbUser.id),
        eq(progress.topic, quiz.topic)
      ),
    })

    if (existingProgress) {
      await db
        .update(progress)
        .set({
          masteryLevel: Math.min(1, existingProgress.masteryLevel + (result.score * 0.1)),
          totalQuizzes: existingProgress.totalQuizzes + 1,
          correctAnswers: existingProgress.correctAnswers + result.correctAnswers,
          totalAnswers: existingProgress.totalAnswers + result.totalQuestions,
          lastActivity: new Date(),
          updatedAt: new Date(),
        })
        .where(eq(progress.id, existingProgress.id))
    } else {
      await db.insert(progress).values({
        userId: dbUser.id,
        topic: quiz.topic,
        masteryLevel: result.score,
        totalQuizzes: 1,
        correctAnswers: result.correctAnswers,
        totalAnswers: result.totalQuestions,
      })
    }

    return NextResponse.json({
      result: {
        ...result,
        attemptId: attempt.id,
      },
    })
  } catch (error) {
    console.error("Error in quiz evaluation API:", error)
    return NextResponse.json(
      { error: "Failed to evaluate quiz" },
      { status: 500 }
    )
  }
}
