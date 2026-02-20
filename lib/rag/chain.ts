import { retrieveRelevantChunks } from "./retriever"
import { createRAGPrompt, RAG_SYSTEM_PROMPT } from "./prompts"
import { generateCompletion } from "../llm/client"
import { checkContentSafety, sanitizeContent } from "../llm/safety"

export interface RAGResponse {
  answer: string
  sources: Array<{
    title?: string
    url?: string
    type: string
    topic?: string
  }>
  confidence: number
}

export interface RAGOptions {
  maxChunks?: number
  scoreThreshold?: number
  filters?: {
    topic?: string
    difficulty?: string
    education_level?: string
  }
}

export async function queryRAG(
  question: string,
  options: RAGOptions = {}
): Promise<RAGResponse> {
  try {
    // Retrieve relevant chunks
    const chunks = await retrieveRelevantChunks(question, {
      limit: options.maxChunks || 5,
      scoreThreshold: options.scoreThreshold || 0.7,
      filters: options.filters,
    })

    if (chunks.length === 0) {
      return {
        answer: "I couldn't find relevant information in the knowledge base to answer this question. Please try rephrasing or ask about a different topic.",
        sources: [],
        confidence: 0,
      }
    }

    // Create prompt with context
    const prompt = createRAGPrompt(
      question,
      chunks.map((c) => ({
        text: c.text,
        metadata: c.metadata,
      }))
    )

    // Generate answer
    let answer = await generateCompletion(prompt, {
      systemPrompt: RAG_SYSTEM_PROMPT,
      temperature: 0.7,
      maxTokens: 2000,
    })

    // Safety check
    const safetyCheck = checkContentSafety(answer)
    if (!safetyCheck.isSafe) {
      answer = sanitizeContent(answer)
      // Add safety note if content was modified
      answer += "\n\nNote: This response has been filtered to ensure educational content only."
    }

    // Extract sources
    const sources = chunks.map((chunk) => ({
      title: chunk.metadata.title,
      url: chunk.metadata.url,
      type: chunk.metadata.source || "educational",
      topic: chunk.metadata.topic,
    }))

    // Calculate average confidence from chunk scores
    const avgConfidence =
      chunks.reduce((sum, chunk) => sum + chunk.score, 0) / chunks.length

    return {
      answer,
      sources: Array.from(
        new Map(sources.map((s) => [s.title || s.url || s.type, s])).values()
      ),
      confidence: avgConfidence,
    }
  } catch (error) {
    console.error("Error in RAG query:", error)
    throw error
  }
}
