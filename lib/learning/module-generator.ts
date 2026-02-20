import { queryRAG } from "../rag/chain"
import { createModuleGenerationPrompt } from "./prompts"
import { generateCompletion } from "../llm/client"
import { RAG_SYSTEM_PROMPT } from "../rag/prompts"
import { retrieveRelevantChunks } from "../rag/retriever"
import { validateEducationalContent } from "../llm/safety"

export interface LearningModule {
  title: string
  summary: string
  objectives: string[]
  sections: Array<{
    title: string
    content: string
    examples?: string[]
  }>
  keyConcepts: string[]
  sources: Array<{
    title: string
    type: string
    url?: string
  }>
}

export interface ModuleGenerationOptions {
  topic: string
  studentLevel: "school" | "undergrad" | "postgrad"
  interests?: string[]
  difficulty?: "beginner" | "intermediate" | "advanced"
}

export async function generateLearningModule(
  options: ModuleGenerationOptions
): Promise<LearningModule> {
  try {
    // Retrieve relevant context (wrapped so Qdrant failures don't crash generation)
    const query = `${options.topic} ${options.interests?.join(" ") || ""} biotechnology education`
    let chunks: Awaited<ReturnType<typeof retrieveRelevantChunks>> = []
    try {
      // Pass 1: filtered by education level
      chunks = await retrieveRelevantChunks(query, {
        limit: 5,
        scoreThreshold: 0.5,
        filters: { education_level: options.studentLevel },
      })

      // Pass 2: broad fallback — no filters, lower threshold
      if (chunks.length === 0) {
        chunks = await retrieveRelevantChunks(query, {
          limit: 5,
          scoreThreshold: 0.3,
        })
      }

      // Pass 3: last resort — very low threshold
      if (chunks.length === 0) {
        chunks = await retrieveRelevantChunks(options.topic, {
          limit: 5,
          scoreThreshold: 0.1,
        })
      }
    } catch (qdrantError) {
      console.warn("Qdrant retrieval failed, generating from GPT knowledge:", qdrantError)
      chunks = []
    }

    // Create prompt (works with or without RAG context)

    const prompt = createModuleGenerationPrompt(
      options.topic,
      options.studentLevel,
      options.interests || [],
      chunks.map((c) => ({
        text: c.text,
        metadata: c.metadata,
      }))
    )

    // Generate module
    const response = await generateCompletion(prompt, {
      systemPrompt: RAG_SYSTEM_PROMPT,
      temperature: 0.7,
      maxTokens: 3000,
    })

    // Parse JSON response
    let module: LearningModule
    try {
      // Extract JSON from markdown code blocks if present
      const jsonMatch = response.match(/```json\n([\s\S]*?)\n```/) ||
        response.match(/```\n([\s\S]*?)\n```/)
      const jsonText = jsonMatch ? jsonMatch[1] : response
      module = JSON.parse(jsonText.trim())
    } catch (parseError) {
      // Fallback: try to extract structured data from text
      console.warn("Failed to parse JSON, attempting text extraction")
      module = {
        title: options.topic,
        summary: response.substring(0, 200),
        objectives: [],
        sections: [{ title: "Content", content: response }],
        keyConcepts: [],
        sources: chunks.map((c) => ({
          title: c.metadata.title || "Source",
          type: c.metadata.source || "educational",
        })),
      }
    }

    // Validate content safety
    const fullContent = [
      module.summary,
      ...module.sections.map((s) => s.content),
    ].join(" ")

    const validation = validateEducationalContent(fullContent)
    if (!validation.isValid) {
      console.warn("Content validation warnings:", validation.warnings)
    }

    // Ensure sources are included
    if (module.sources.length === 0) {
      module.sources = chunks.map((c) => ({
        title: c.metadata.title || "Source",
        type: c.metadata.source || "educational",
        url: c.metadata.url,
      }))
    }

    return module
  } catch (error) {
    console.error("Error generating learning module:", error)
    throw error
  }
}
