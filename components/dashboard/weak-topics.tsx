"use client"

import { motion } from "framer-motion"
import { AlertCircle, BookOpen } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

interface WeakTopic {
  topic: string
  masteryLevel: number
  lastActivity: string
  recommendation: string
}

interface WeakTopicsProps {
  topics: WeakTopic[]
}

export function WeakTopics({ topics }: WeakTopicsProps) {
  if (topics.length === 0) {
    return (
      <Card className="card-glass">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-biotech-soft-green" />
            Weak Topics
          </CardTitle>
          <CardDescription>Areas that need improvement</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-center py-4">
            Great job! You don't have any weak topics at the moment.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="card-glass">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertCircle className="h-5 w-5 text-yellow-500" />
          Weak Topics
        </CardTitle>
        <CardDescription>Areas that need improvement</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {topics.map((topic, index) => (
            <motion.div
              key={topic.topic}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="flex items-start justify-between p-3 rounded-lg bg-muted/50 border border-yellow-500/20"
            >
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <BookOpen className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">
                    {topic.topic.replace(/_/g, " ")}
                  </span>
                  <Badge variant="outline" className="text-xs">
                    {Math.round(topic.masteryLevel * 100)}% mastery
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  {topic.recommendation}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
