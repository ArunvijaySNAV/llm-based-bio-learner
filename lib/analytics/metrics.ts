import { db } from "../db"
import { analyticsEvents, quizAttempts, quizzes, progress } from "../db/schema"
import { eq, and, gte, sql } from "drizzle-orm"

export interface ProgressMetrics {
  date: string
  modulesCompleted: number
  quizzesCompleted: number
  averageScore: number
}

export interface TopicMastery {
  topic: string
  masteryLevel: number
  totalQuizzes: number
  averageScore: number
}

export interface WeakTopic {
  topic: string
  masteryLevel: number
  lastActivity: Date
  recommendation: string
}

export async function getProgressOverTime(
  userId: string,
  days: number = 30
): Promise<ProgressMetrics[]> {
  const startDate = new Date()
  startDate.setDate(startDate.getDate() - days)

  // Get module completions
  const moduleCompletions = await db
    .select({
      date: sql<string>`DATE(${analyticsEvents.timestamp})`,
      count: sql<number>`COUNT(*)`,
    })
    .from(analyticsEvents)
    .where(
      and(
        eq(analyticsEvents.userId, userId),
        eq(analyticsEvents.eventType, "module_completed"),
        gte(analyticsEvents.timestamp, startDate)
      )
    )
    .groupBy(sql`DATE(${analyticsEvents.timestamp})`)

  // Get quiz completions and scores
  const quizData = await db
    .select({
      date: sql<string>`DATE(${quizAttempts.completedAt})`,
      count: sql<number>`COUNT(*)`,
      avgScore: sql<number>`AVG(${quizAttempts.score})`,
    })
    .from(quizAttempts)
    .where(
      and(
        eq(quizAttempts.userId, userId),
        gte(quizAttempts.completedAt, startDate)
      )
    )
    .groupBy(sql`DATE(${quizAttempts.completedAt})`)

  // Combine data by date
  const dateMap = new Map<string, ProgressMetrics>()

  moduleCompletions.forEach((mc) => {
    if (!dateMap.has(mc.date)) {
      dateMap.set(mc.date, {
        date: mc.date,
        modulesCompleted: 0,
        quizzesCompleted: 0,
        averageScore: 0,
      })
    }
    dateMap.get(mc.date)!.modulesCompleted = Number(mc.count)
  })

  quizData.forEach((qd) => {
    if (!dateMap.has(qd.date)) {
      dateMap.set(qd.date, {
        date: qd.date,
        modulesCompleted: 0,
        quizzesCompleted: 0,
        averageScore: 0,
      })
    }
    const entry = dateMap.get(qd.date)!
    entry.quizzesCompleted = Number(qd.count)
    entry.averageScore = Number(qd.avgScore) || 0
  })

  return Array.from(dateMap.values()).sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  )
}

export async function getTopicMastery(userId: string): Promise<TopicMastery[]> {
  const allProgress = await db.query.progress.findMany({
    where: (progress, { eq }) => eq(progress.userId, userId),
  })

  // Get average scores per topic from quiz attempts joined with quizzes for topic name
  const topicScores = await db
    .select({
      topic: quizzes.topic,
      avgScore: sql<number>`AVG(${quizAttempts.score})`,
    })
    .from(quizAttempts)
    .innerJoin(quizzes, eq(quizAttempts.quizId, quizzes.id))
    .where(eq(quizAttempts.userId, userId))
    .groupBy(quizzes.topic)

  const scoreMap = new Map<string, number>()
  topicScores.forEach((ts) => {
    scoreMap.set(ts.topic, Number(ts.avgScore) || 0)
  })

  return allProgress.map((p) => ({
    topic: p.topic,
    masteryLevel: p.masteryLevel,
    totalQuizzes: p.totalQuizzes,
    averageScore: scoreMap.get(p.topic) || 0,
  }))
}

export async function getWeakTopics(
  userId: string,
  threshold: number = 0.6
): Promise<WeakTopic[]> {
  const allProgress = await db.query.progress.findMany({
    where: (progress, { eq }) => eq(progress.userId, userId),
    orderBy: (progress, { asc }) => asc(progress.masteryLevel),
  })

  const weakTopics = allProgress
    .filter((p) => p.masteryLevel < threshold)
    .map((p) => ({
      topic: p.topic,
      masteryLevel: p.masteryLevel,
      lastActivity: p.lastActivity,
      recommendation:
        p.masteryLevel < 0.3
          ? "Start with beginner-level content"
          : p.masteryLevel < 0.5
            ? "Review intermediate concepts"
            : "Practice with advanced questions",
    }))

  return weakTopics
}

export async function getOverallStats(userId: string): Promise<{
  totalModules: number
  totalQuizzes: number
  averageScore: number
  totalTimeSpent: number
}> {
  const [moduleCount] = await db
    .select({ count: sql<number>`COUNT(*)` })
    .from(analyticsEvents)
    .where(
      and(
        eq(analyticsEvents.userId, userId),
        eq(analyticsEvents.eventType, "module_completed")
      )
    )

  const quizStats = await db
    .select({
      count: sql<number>`COUNT(*)`,
      avgScore: sql<number>`AVG(${quizAttempts.score})`,
      totalTime: sql<number>`SUM(${quizAttempts.timeSpent})`,
    })
    .from(quizAttempts)
    .where(eq(quizAttempts.userId, userId))

  return {
    totalModules: Number(moduleCount?.count) || 0,
    totalQuizzes: Number(quizStats[0]?.count) || 0,
    averageScore: Number(quizStats[0]?.avgScore) || 0,
    totalTimeSpent: Number(quizStats[0]?.totalTime) || 0,
  }
}
