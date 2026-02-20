import { qdrantClient, COLLECTION_NAME } from "./client"

export interface BiotechChunkMetadata {
  topic: string
  difficulty: "beginner" | "intermediate" | "advanced"
  education_level: "school" | "undergrad" | "postgrad"
  source: "textbook" | "pubmed" | "preprint" | "educational"
  title?: string
  url?: string
  chunk_index?: number
}

export async function ensureCollection() {
  try {
    const collections = await qdrantClient.getCollections()
    const collectionExists = collections.collections.some(
      (c) => c.name === COLLECTION_NAME
    )

    if (!collectionExists) {
      await qdrantClient.createCollection(COLLECTION_NAME, {
        vectors: {
          size: 1536, // OpenAI ada-002 embedding size
          distance: "Cosine",
        },
      })
      console.log(`Created Qdrant collection: ${COLLECTION_NAME}`)
    } else {
      console.log(`Qdrant collection already exists: ${COLLECTION_NAME}`)
    }
  } catch (error) {
    console.error("Error ensuring Qdrant collection:", error)
    throw error
  }
}

export async function deleteCollection() {
  try {
    await qdrantClient.deleteCollection(COLLECTION_NAME)
    console.log(`Deleted Qdrant collection: ${COLLECTION_NAME}`)
  } catch (error) {
    console.error("Error deleting Qdrant collection:", error)
    throw error
  }
}
