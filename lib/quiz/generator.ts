import { retrieveRelevantChunks } from "../rag/retriever"
import { createQuizGenerationPrompt } from "./prompts"
import { generateCompletion } from "../llm/client"
import { RAG_SYSTEM_PROMPT } from "../rag/prompts"

export interface QuizQuestion {
  id: string
  type: "multiple_choice" | "short_answer"
  question: string
  options?: string[]
  correctAnswer: string
  explanation: string
}

export interface Quiz {
  title: string
  topic: string
  difficulty: string
  questions: QuizQuestion[]
}

export interface QuizGenerationOptions {
  topic: string
  difficulty?: "beginner" | "intermediate" | "advanced"
  educationLevel?: "school" | "undergrad" | "postgrad"
  numQuestions?: number
  moduleContent?: string
}

export async function generateQuiz(
  options: QuizGenerationOptions
): Promise<Quiz> {
  try {
    let content = options.moduleContent || ""

    // If no content provided, retrieve from knowledge base
    if (!content) {
      // Pass 1: filtered by difficulty
      let chunks = await retrieveRelevantChunks(
        `${options.topic} biotechnology education`,
        {
          limit: 3,
          scoreThreshold: 0.5,
          filters: { difficulty: options.difficulty },
        }
      )

      // Pass 2: broad fallback — no filters
      if (chunks.length === 0) {
        chunks = await retrieveRelevantChunks(options.topic, {
          limit: 3,
          scoreThreshold: 0.2,
        })
      }

      content = chunks.map((c) => c.text).join("\n\n")
    }

    // If still no content, generate from GPT's own biotech knowledge
    if (!content) {
      content = `Generate quiz questions about ${options.topic} at ${options.difficulty || "intermediate"} level based on your biotech knowledge. Focus on conceptual understanding.`
    }

    // Create prompt
    const prompt = createQuizGenerationPrompt(
      content,
      options.topic,
      options.difficulty || "intermediate",
      options.numQuestions || 5
    )

    // Generate quiz
    const response = await generateCompletion(prompt, {
      systemPrompt: RAG_SYSTEM_PROMPT,
      temperature: 0.7,
      maxTokens: 3000,
    })

    // Parse JSON response
    let quiz: Quiz
    try {
      const jsonMatch = response.match(/```json\n([\s\S]*?)\n```/) ||
        response.match(/```\n([\s\S]*?)\n```/)
      const jsonText = jsonMatch ? jsonMatch[1] : response
      const parsed = JSON.parse(jsonText.trim())

      // Ensure proper structure
      quiz = {
        title: parsed.title || `Quiz: ${options.topic}`,
        topic: options.topic,
        difficulty: options.difficulty || "intermediate",
        questions: parsed.questions || parsed.map((q: QuizQuestion, i: number) => ({
          ...q,
          id: q.id || `q${i + 1}`,
        })),
      }
    } catch (parseError) {
      console.error("Failed to parse quiz JSON:", parseError)
      throw new Error("Failed to generate valid quiz format")
    }

    // Validate questions
    if (!quiz.questions || quiz.questions.length === 0) {
      throw new Error("Generated quiz has no questions")
    }

    // Ensure all questions have IDs
    quiz.questions = quiz.questions.map((q, i) => ({
      ...q,
      id: q.id || `q${i + 1}`,
    }))

    return quiz
  } catch (error) {
    console.error("Error generating quiz:", error)
    throw error
  }
}
