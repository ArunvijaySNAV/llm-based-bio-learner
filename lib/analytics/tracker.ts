import { db } from "../db"
import { analyticsEvents } from "../db/schema"
import posthog from "posthog-js"

export type AnalyticsEventType =
  | "module_viewed"
  | "module_completed"
  | "quiz_started"
  | "quiz_completed"
  | "quiz_question_answered"
  | "learning_path_viewed"
  | "topic_searched"
  | "content_generated"
  | "safety_constraint_applied"

export interface AnalyticsEventData {
  [key: string]: any
}

export async function trackEvent(
  userId: string,
  eventType: AnalyticsEventType,
  eventData?: AnalyticsEventData
): Promise<void> {
  try {
    // Store in PostgreSQL
    await db.insert(analyticsEvents).values({
      userId,
      eventType,
      eventData: eventData || {},
    })

    // Track in PostHog (client-side only)
    if (typeof window !== "undefined" && posthog.__loaded) {
      posthog.capture(eventType, {
        ...eventData,
        userId,
      })
    }
  } catch (error) {
    console.error("Error tracking event:", error)
    // Don't throw - analytics failures shouldn't break the app
  }
}

export async function trackModuleView(
  userId: string,
  moduleId: string,
  topic: string
): Promise<void> {
  await trackEvent(userId, "module_viewed", {
    moduleId,
    topic,
    timestamp: new Date().toISOString(),
  })
}

export async function trackQuizStart(
  userId: string,
  quizId: string,
  topic: string
): Promise<void> {
  await trackEvent(userId, "quiz_started", {
    quizId,
    topic,
    timestamp: new Date().toISOString(),
  })
}

export async function trackQuizComplete(
  userId: string,
  quizId: string,
  score: number,
  timeSpent: number
): Promise<void> {
  await trackEvent(userId, "quiz_completed", {
    quizId,
    score,
    timeSpent,
    timestamp: new Date().toISOString(),
  })
}
