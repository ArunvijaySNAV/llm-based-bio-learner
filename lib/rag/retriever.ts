import { qdrantClient, COLLECTION_NAME } from "../qdrant/client"
import { generateEmbedding } from "../embeddings/generator"
import type { BiotechChunkMetadata } from "../qdrant/collections"

export interface RetrievedChunk {
  text: string
  metadata: BiotechChunkMetadata & Record<string, any>
  score: number
}

export interface RetrievalOptions {
  limit?: number
  scoreThreshold?: number
  filters?: {
    topic?: string
    difficulty?: string
    education_level?: string
  }
}

export async function retrieveRelevantChunks(
  query: string,
  options: RetrievalOptions = {}
): Promise<RetrievedChunk[]> {
  try {
    const queryEmbedding = await generateEmbedding(query)
    const limit = options.limit || 5
    const scoreThreshold = options.scoreThreshold || 0.7

    // Build filter if provided
    const filter: any = {}
    if (options.filters) {
      const must: any[] = []
      
      if (options.filters.topic) {
        must.push({
          key: "topic",
          match: { value: options.filters.topic },
        })
      }
      
      if (options.filters.difficulty) {
        must.push({
          key: "difficulty",
          match: { value: options.filters.difficulty },
        })
      }
      
      if (options.filters.education_level) {
        must.push({
          key: "education_level",
          match: { value: options.filters.education_level },
        })
      }
      
      if (must.length > 0) {
        filter.must = must
      }
    }

    const searchParams: any = {
      vector: queryEmbedding,
      limit,
      score_threshold: scoreThreshold,
    }

    if (Object.keys(filter).length > 0) {
      searchParams.filter = filter
    }

    const searchResults = await qdrantClient.search(COLLECTION_NAME, searchParams)

    return searchResults.map((result) => ({
      text: result.payload?.text as string,
      metadata: {
        topic: result.payload?.topic,
        difficulty: result.payload?.difficulty,
        education_level: result.payload?.education_level,
        source: result.payload?.source,
        title: result.payload?.title,
        url: result.payload?.url,
        ...result.payload,
      } as BiotechChunkMetadata & Record<string, any>,
      score: result.score || 0,
    }))
  } catch (error) {
    console.error("Error retrieving chunks:", error)
    throw error
  }
}
