"use client"

import { motion } from "framer-motion"
import { CheckCircle2, Circle, PlayCircle } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

interface LearningPathModule {
  moduleId?: string
  topic: string
  order: number
  status: "pending" | "in_progress" | "completed"
  recommendedDifficulty: "beginner" | "intermediate" | "advanced"
  reason: string
}

interface PathVisualizerProps {
  modules: LearningPathModule[]
  currentModuleIndex: number
  focusAreas: string[]
}

export function PathVisualizer({ modules, currentModuleIndex, focusAreas }: PathVisualizerProps) {
  const getStatusIcon = (status: string, index: number) => {
    if (status === "completed") {
      return <CheckCircle2 className="h-5 w-5 text-biotech-soft-green" />
    } else if (status === "in_progress" || index === currentModuleIndex) {
      return <PlayCircle className="h-5 w-5 text-biotech-cyan animate-pulse" />
    } else {
      return <Circle className="h-5 w-5 text-muted-foreground" />
    }
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "beginner":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
      case "intermediate":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
      case "advanced":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <div className="space-y-6">
      {focusAreas.length > 0 && (
        <Card className="card-glass">
          <CardHeader>
            <CardTitle>Focus Areas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {focusAreas.map((area, index) => (
                <Badge key={index} variant="secondary">
                  {area.replace(/_/g, " ")}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="space-y-4">
        {modules.map((module, index) => (
          <motion.div
            key={module.order}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card
              className={`card-glass ${
                index === currentModuleIndex
                  ? "ring-2 ring-biotech-cyan"
                  : ""
              }`}
            >
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 mt-1">
                    {getStatusIcon(module.status, index)}
                  </div>
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-lg">
                        {module.topic.replace(/_/g, " ")}
                      </h3>
                      <Badge className={getDifficultyColor(module.recommendedDifficulty)}>
                        {module.recommendedDifficulty}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {module.reason}
                    </p>
                    <div className="text-xs text-muted-foreground">
                      Step {module.order + 1} of {modules.length}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
