"use client"

import { motion } from "framer-motion"
import { BookOpen, ClipboardCheck, TrendingUp, Clock } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface MetricsCardsProps {
  stats: {
    totalModules: number
    totalQuizzes: number
    averageScore: number
    totalTimeSpent: number
  }
}

export function MetricsCards({ stats }: MetricsCardsProps) {
  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    if (hours > 0) {
      return `${hours}h ${minutes}m`
    }
    return `${minutes}m`
  }

  const cards = [
    {
      title: "Modules Completed",
      value: stats.totalModules,
      icon: BookOpen,
      color: "text-biotech-teal",
      bgColor: "bg-biotech-teal/10",
    },
    {
      title: "Quizzes Completed",
      value: stats.totalQuizzes,
      icon: ClipboardCheck,
      color: "text-biotech-cyan",
      bgColor: "bg-biotech-cyan/10",
    },
    {
      title: "Average Score",
      value: `${Math.round(stats.averageScore * 100)}%`,
      icon: TrendingUp,
      color: "text-biotech-soft-green",
      bgColor: "bg-biotech-soft-green/10",
    },
    {
      title: "Time Spent",
      value: formatTime(stats.totalTimeSpent),
      icon: Clock,
      color: "text-purple-500",
      bgColor: "bg-purple-500/10",
    },
  ]

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {cards.map((card, index) => {
        const Icon = card.icon
        return (
          <motion.div
            key={card.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className="card-glass">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  {card.title}
                </CardTitle>
                <div className={`p-2 rounded-lg ${card.bgColor}`}>
                  <Icon className={`h-4 w-4 ${card.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{card.value}</div>
              </CardContent>
            </Card>
          </motion.div>
        )
      })}
    </div>
  )
}
