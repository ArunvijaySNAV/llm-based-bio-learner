"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { QuestionCard } from "./question-card"
import { ErrorBanner } from "@/components/ui/error-banner"
import { Loader2, AlertTriangle } from "lucide-react"

interface QuizQuestion {
  id: string
  type: "multiple_choice" | "short_answer"
  question: string
  options?: string[]
  correctAnswer: string
  explanation: string
}

interface Quiz {
  id: string
  title: string
  topic: string
  difficulty: string
  questions: QuizQuestion[]
}

interface QuizInterfaceProps {
  quiz: Quiz
  onComplete: (answers: Array<{ questionId: string; answer: string }>, timeSpent: number) => Promise<void>
}

export function QuizInterface({ quiz, onComplete }: QuizInterfaceProps) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [startTime] = useState(Date.now())
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [unansweredWarning, setUnansweredWarning] = useState(false)

  const handleAnswer = (questionId: string, answer: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: answer }))
    setUnansweredWarning(false)
  }

  const handleNext = () => {
    if (currentQuestionIndex < quiz.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1)
    }
  }

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1)
    }
  }

  const handleSubmit = async () => {
    const unanswered = quiz.questions.filter((q) => !answers[q.id])
    if (unanswered.length > 0) {
      setUnansweredWarning(true)
      // Jump to first unanswered question
      const firstUnansweredIndex = quiz.questions.findIndex((q) => !answers[q.id])
      setCurrentQuestionIndex(firstUnansweredIndex)
      return
    }

    setLoading(true)
    setError(null)
    const timeSpent = Math.floor((Date.now() - startTime) / 1000)

    try {
      const answerArray = Object.entries(answers).map(([questionId, answer]) => ({
        questionId,
        answer,
      }))
      await onComplete(answerArray, timeSpent)
      setSubmitted(true)
    } catch (err: any) {
      setError(err?.message || "Failed to submit quiz. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  if (submitted) {
    return (
      <div className="space-y-4">
        <Card className="card-glass">
          <CardHeader>
            <CardTitle>Quiz Submitted!</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              Your answers have been submitted. Check the feedback below.
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  const currentQuestion = quiz.questions[currentQuestionIndex]
  const answeredCount = Object.keys(answers).length
  const progress = ((currentQuestionIndex + 1) / quiz.questions.length) * 100

  return (
    <div className="space-y-6">
      <Card className="card-glass">
        <CardHeader>
          <CardTitle>{quiz.title}</CardTitle>
          <div className="flex items-center justify-between mt-4">
            <span className="text-sm text-muted-foreground">
              Question {currentQuestionIndex + 1} of {quiz.questions.length}
              <span className="ml-3 text-muted-foreground/60">
                ({answeredCount}/{quiz.questions.length} answered)
              </span>
            </span>
            <div className="w-48 h-2 bg-muted rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-biotech-teal"
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
          </div>
        </CardHeader>
      </Card>

      {error && (
        <ErrorBanner message={error} onDismiss={() => setError(null)} />
      )}

      {unansweredWarning && (
        <div className="flex items-center gap-2 rounded-lg border border-yellow-500/30 bg-yellow-500/10 px-4 py-3 text-sm text-yellow-500">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          Please answer all questions before submitting. Jumping to the first unanswered question.
        </div>
      )}

      <QuestionCard
        question={currentQuestion}
        answer={answers[currentQuestion.id] || ""}
        onAnswer={(answer) => handleAnswer(currentQuestion.id, answer)}
      />

      <div className="flex justify-between">
        <Button
          variant="outline"
          onClick={handlePrevious}
          disabled={currentQuestionIndex === 0}
        >
          ← Previous
        </Button>
        {currentQuestionIndex === quiz.questions.length - 1 ? (
          <Button onClick={handleSubmit} disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Submitting…
              </>
            ) : (
              `Submit Quiz (${answeredCount}/${quiz.questions.length} answered)`
            )}
          </Button>
        ) : (
          <Button onClick={handleNext}>Next →</Button>
        )}
      </div>
    </div>
  )
}
