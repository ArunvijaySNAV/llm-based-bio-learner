import { QdrantClient } from "@qdrant/js-client-rest"

if (!process.env.QDRANT_URL) {
  throw new Error("QDRANT_URL environment variable is not set")
}

// Qdrant cloud URLs need to be handled properly
const qdrantUrl = process.env.QDRANT_URL || ""
const qdrantApiKey = process.env.QDRANT_API_KEY

export const qdrantClient = new QdrantClient({
  url: qdrantUrl,
  apiKey: qdrantApiKey,
})

export const COLLECTION_NAME = process.env.QDRANT_COLLECTION_NAME || "biotech_knowledge"
