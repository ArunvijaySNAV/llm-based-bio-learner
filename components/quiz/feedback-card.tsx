"use client"

import { motion } from "framer-motion"
import { CheckCircle2, XCircle } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

interface Feedback {
  questionId: string
  isCorrect: boolean
  userAnswer: string
  correctAnswer: string
  explanation: string
  feedback: string
}

interface FeedbackCardProps {
  feedback: Feedback[]
  score: number
  totalQuestions: number
}

export function FeedbackCard({ feedback, score, totalQuestions }: FeedbackCardProps) {
  const correctCount = feedback.filter((f) => f.isCorrect).length

  return (
    <div className="space-y-4">
      <Card className="card-glass">
        <CardHeader>
          <CardTitle>Quiz Results</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="text-3xl font-bold text-biotech-teal">
                {Math.round(score * 100)}%
              </div>
              <div className="text-sm text-muted-foreground">
                {correctCount} out of {totalQuestions} correct
              </div>
            </div>
            <Badge
              variant={score >= 0.7 ? "default" : score >= 0.5 ? "secondary" : "destructive"}
              className="text-lg px-4 py-2"
            >
              {score >= 0.7 ? "Excellent" : score >= 0.5 ? "Good" : "Needs Improvement"}
            </Badge>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-3">
        {feedback.map((item, index) => (
          <motion.div
            key={item.questionId}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className="card-glass">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 mt-1">
                    {item.isCorrect ? (
                      <CheckCircle2 className="h-5 w-5 text-biotech-soft-green" />
                    ) : (
                      <XCircle className="h-5 w-5 text-red-500" />
                    )}
                  </div>
                  <div className="flex-1 space-y-2">
                    <div>
                      <div className="font-medium">Your Answer:</div>
                      <div className="text-sm text-muted-foreground">{item.userAnswer}</div>
                    </div>
                    {!item.isCorrect && (
                      <div>
                        <div className="font-medium">Correct Answer:</div>
                        <div className="text-sm text-biotech-soft-green">{item.correctAnswer}</div>
                      </div>
                    )}
                    <div>
                      <div className="font-medium">Explanation:</div>
                      <div className="text-sm text-muted-foreground">{item.explanation}</div>
                    </div>
                    {item.feedback && (
                      <div className="p-2 rounded bg-muted/50 text-sm">
                        {item.feedback}
                      </div>
                    )}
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
