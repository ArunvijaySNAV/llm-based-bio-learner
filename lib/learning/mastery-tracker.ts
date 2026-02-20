import { db } from "../db"
import { progress } from "../db/schema"
import { eq, and } from "drizzle-orm"

export interface MasteryData {
  topic: string
  masteryLevel: number // 0-1
  totalQuizzes: number
  correctAnswers: number
  totalAnswers: number
  lastActivity: Date
}

export async function getMasteryLevel(
  userId: string,
  topic: string
): Promise<number> {
  const userProgress = await db.query.progress.findFirst({
    where: (progress, { eq, and }) => and(
      eq(progress.userId, userId),
      eq(progress.topic, topic)
    ),
  })

  return userProgress?.masteryLevel || 0
}

export async function getAllMastery(userId: string): Promise<MasteryData[]> {
  const allProgress = await db.query.progress.findMany({
    where: (progress, { eq }) => eq(progress.userId, userId),
  })

  return allProgress.map((p) => ({
    topic: p.topic,
    masteryLevel: p.masteryLevel,
    totalQuizzes: p.totalQuizzes,
    correctAnswers: p.correctAnswers,
    totalAnswers: p.totalAnswers,
    lastActivity: p.lastActivity,
  }))
}

export async function getWeakTopics(
  userId: string,
  threshold: number = 0.6
): Promise<MasteryData[]> {
  const allMastery = await getAllMastery(userId)
  return allMastery.filter((m) => m.masteryLevel < threshold)
}

export function calculateRecommendedDifficulty(
  masteryLevel: number
): "beginner" | "intermediate" | "advanced" {
  if (masteryLevel < 0.4) {
    return "beginner"
  } else if (masteryLevel < 0.7) {
    return "intermediate"
  } else {
    return "advanced"
  }
}
