import { getMasteryLevel, calculateRecommendedDifficulty, getWeakTopics } from "./mastery-tracker"
import { retrieveRelevantChunks } from "../rag/retriever"

export interface LearningPathModule {
  moduleId?: string
  topic: string
  order: number
  status: "pending" | "in_progress" | "completed"
  recommendedDifficulty: "beginner" | "intermediate" | "advanced"
  reason: string
}

export interface AdaptiveLearningPath {
  modules: LearningPathModule[]
  currentModuleIndex: number
  focusAreas: string[]
}

export interface AdaptivePathOptions {
  userId: string
  interests?: string[]
  targetTopics?: string[]
  maxModules?: number
}

export async function generateAdaptivePath(
  options: AdaptivePathOptions
): Promise<AdaptiveLearningPath> {
  try {
    const { userId, interests = [], targetTopics = [], maxModules = 5 } = options

    // Get weak topics
    const weakTopics = await getWeakTopics(userId, 0.6)
    
    // Get mastery for target topics if provided
    const topicMastery = await Promise.all(
      targetTopics.map(async (topic) => ({
        topic,
        mastery: await getMasteryLevel(userId, topic),
      }))
    )

    // Determine focus areas
    const focusAreas: string[] = []
    
    // Add weak topics as focus areas
    weakTopics.forEach((wt) => {
      if (!focusAreas.includes(wt.topic)) {
        focusAreas.push(wt.topic)
      }
    })

    // Add target topics with low mastery
    topicMastery.forEach((tm) => {
      if (tm.mastery < 0.6 && !focusAreas.includes(tm.topic)) {
        focusAreas.push(tm.topic)
      }
    })

    // If no focus areas, use interests or default topics
    if (focusAreas.length === 0) {
      if (interests.length > 0) {
        focusAreas.push(...interests.slice(0, 3))
      } else {
        focusAreas.push("molecular_biology", "genetics", "biochemistry")
      }
    }

    // Generate learning path modules
    const modules: LearningPathModule[] = []
    let order = 0

    // Start with weak topics (foundation first)
    for (const weakTopic of weakTopics.slice(0, Math.floor(maxModules / 2))) {
      const mastery = await getMasteryLevel(userId, weakTopic.topic)
      modules.push({
        topic: weakTopic.topic,
        order: order++,
        status: mastery === 0 ? "pending" : "in_progress",
        recommendedDifficulty: calculateRecommendedDifficulty(mastery),
        reason: `Focus area: Low mastery (${Math.round(mastery * 100)}%)`,
      })
    }

    // Add focus areas
    for (const focusArea of focusAreas.slice(0, maxModules - modules.length)) {
      if (!modules.some((m) => m.topic === focusArea)) {
        const mastery = await getMasteryLevel(userId, focusArea)
        modules.push({
          topic: focusArea,
          order: order++,
          status: mastery === 0 ? "pending" : mastery < 0.7 ? "in_progress" : "completed",
          recommendedDifficulty: calculateRecommendedDifficulty(mastery),
          reason: interests.includes(focusArea)
            ? "Based on your interests"
            : "Recommended learning path",
        })
      }
    }

    // Sort by order
    modules.sort((a, b) => a.order - b.order)

    // Find current module (first pending or in_progress)
    const currentModuleIndex = modules.findIndex(
      (m) => m.status === "pending" || m.status === "in_progress"
    )

    return {
      modules,
      currentModuleIndex: currentModuleIndex >= 0 ? currentModuleIndex : 0,
      focusAreas: focusAreas.slice(0, 5),
    }
  } catch (error) {
    console.error("Error generating adaptive path:", error)
    throw error
  }
}

export async function updatePathProgress(
  userId: string,
  moduleId: string,
  topic: string,
  completed: boolean
): Promise<void> {
  // This would update the learning path status
  // Implementation depends on how paths are stored
  // For now, we'll rely on mastery tracking
}
