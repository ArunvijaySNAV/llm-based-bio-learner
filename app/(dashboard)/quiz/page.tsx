"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { QuizInterface } from "@/components/quiz/quiz-interface"
import { FeedbackCard } from "@/components/quiz/feedback-card"
import { ErrorBanner } from "@/components/ui/error-banner"
import { Loader2, BrainCircuit } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"

export default function QuizPage() {
  const [quiz, setQuiz] = useState<any>(null)
  const [feedback, setFeedback] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [topic, setTopic] = useState("")
  const [difficulty, setDifficulty] = useState<"beginner" | "intermediate" | "advanced">("intermediate")

  const handleGenerate = async () => {
    if (!topic.trim()) return

    setLoading(true)
    setError(null)
    try {
      const response = await fetch("/api/quiz/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: topic.trim(),
          difficulty,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data?.error || "Failed to generate quiz")
      }

      setQuiz(data.quiz)
      setFeedback(null)
    } catch (err: any) {
      setError(err?.message || "Failed to generate quiz. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const handleComplete = async (
    answers: Array<{ questionId: string; answer: string }>,
    timeSpent: number
  ) => {
    if (!quiz) return

    setLoading(true)
    setError(null)
    try {
      const response = await fetch("/api/quiz/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          quizId: quiz.id,
          answers,
          timeSpent,
          questions: quiz.questions,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data?.error || "Failed to evaluate quiz")
      }

      setFeedback(data.result)
    } catch (err: any) {
      setError(err?.message || "Failed to evaluate quiz. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Quiz</h1>
        <p className="text-muted-foreground">
          Test your knowledge with AI-generated quizzes
        </p>
      </div>

      <AnimatePresence mode="wait">
        {!quiz ? (
          <motion.div
            key="form"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            <Card className="card-glass max-w-2xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BrainCircuit className="h-5 w-5 text-primary" />
                  Generate Quiz
                </CardTitle>
                <CardDescription>
                  Enter a topic to generate a personalized quiz
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {error && (
                  <ErrorBanner
                    message={error}
                    onDismiss={() => setError(null)}
                  />
                )}

                <div>
                  <label className="text-sm font-medium mb-2 block">Topic</label>
                  <input
                    type="text"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && !loading && topic.trim() && handleGenerate()}
                    placeholder="e.g., DNA structure, protein synthesis"
                    className="w-full px-3 py-2 border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/40"
                    disabled={loading}
                  />
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Difficulty</label>
                  <select
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value as any)}
                    className="w-full px-3 py-2 border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/40"
                    disabled={loading}
                  >
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                </div>

                <Button
                  onClick={handleGenerate}
                  disabled={loading || !topic.trim()}
                  className="w-full"
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Generating quiz…
                    </>
                  ) : (
                    "Generate Quiz"
                  )}
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        ) : feedback ? (
          <motion.div
            key="feedback"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
          >
            {error && <ErrorBanner message={error} onDismiss={() => setError(null)} />}
            <Button
              variant="outline"
              onClick={() => {
                setQuiz(null)
                setFeedback(null)
                setTopic("")
                setError(null)
              }}
              className="mb-4"
            >
              ← Create New Quiz
            </Button>
            <FeedbackCard
              feedback={feedback.feedback}
              score={feedback.score}
              totalQuestions={feedback.totalQuestions}
            />
          </motion.div>
        ) : (
          <motion.div
            key="quiz"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
          >
            {error && (
              <div className="mb-4">
                <ErrorBanner message={error} onDismiss={() => setError(null)} />
              </div>
            )}
            {loading && (
              <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground mb-4">
                <Loader2 className="h-4 w-4 animate-spin" />
                Evaluating your answers…
              </div>
            )}
            <QuizInterface quiz={quiz} onComplete={handleComplete} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
