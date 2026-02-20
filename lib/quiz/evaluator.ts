import { createQuizEvaluationPrompt } from "./prompts"
import { generateCompletion } from "../llm/client"
import { RAG_SYSTEM_PROMPT } from "../rag/prompts"

export interface QuizAnswer {
  questionId: string
  answer: string
}

export interface QuizFeedback {
  questionId: string
  isCorrect: boolean
  userAnswer: string
  correctAnswer: string
  explanation: string
  feedback: string
}

export interface QuizEvaluationResult {
  score: number
  totalQuestions: number
  correctAnswers: number
  feedback: QuizFeedback[]
}

export interface QuizQuestion {
  id: string
  type: "multiple_choice" | "short_answer"
  question: string
  options?: string[]
  correctAnswer: string
  explanation: string
}

export async function evaluateQuiz(
  questions: QuizQuestion[],
  answers: QuizAnswer[]
): Promise<QuizEvaluationResult> {
  try {
    const feedback: QuizFeedback[] = []

    for (const question of questions) {
      const answer = answers.find((a) => a.questionId === question.id)
      const userAnswer = answer?.answer || ""

      let isCorrect = false
      let explanation = question.explanation
      let feedbackText = ""

      if (question.type === "multiple_choice") {
        // Exact match for multiple choice
        isCorrect =
          userAnswer.toLowerCase().trim() ===
          question.correctAnswer.toLowerCase().trim()
        feedbackText = isCorrect
          ? "Correct! Well done."
          : `Incorrect. The correct answer is: ${question.correctAnswer}`
      } else {
        // Use LLM for short answer evaluation
        try {
          const evalPrompt = createQuizEvaluationPrompt(
            question.question,
            question.correctAnswer,
            userAnswer,
            question.type
          )

          const evalResponse = await generateCompletion(evalPrompt, {
            systemPrompt: RAG_SYSTEM_PROMPT,
            temperature: 0.3,
            maxTokens: 500,
          })

          const jsonMatch = evalResponse.match(/```json\n([\s\S]*?)\n```/) ||
                           evalResponse.match(/```\n([\s\S]*?)\n```/)
          const jsonText = jsonMatch ? jsonMatch[1] : evalResponse
          const evaluation = JSON.parse(jsonText.trim())

          isCorrect = evaluation.isCorrect || false
          explanation = evaluation.explanation || question.explanation
          feedbackText = evaluation.feedback || ""
        } catch (evalError) {
          console.error("Error evaluating answer:", evalError)
          // Fallback to simple keyword matching
          const correctLower = question.correctAnswer.toLowerCase()
          const userLower = userAnswer.toLowerCase()
          isCorrect = userLower.includes(correctLower) || correctLower.includes(userLower)
          feedbackText = isCorrect
            ? "Your answer demonstrates understanding of the concept."
            : `Consider reviewing: ${question.explanation}`
        }
      }

      feedback.push({
        questionId: question.id,
        isCorrect,
        userAnswer,
        correctAnswer: question.correctAnswer,
        explanation,
        feedback: feedbackText,
      })
    }

    const correctAnswers = feedback.filter((f) => f.isCorrect).length
    const score = correctAnswers / questions.length

    return {
      score,
      totalQuestions: questions.length,
      correctAnswers,
      feedback,
    }
  } catch (error) {
    console.error("Error evaluating quiz:", error)
    throw error
  }
}
