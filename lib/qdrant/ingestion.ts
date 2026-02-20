import { qdrantClient, COLLECTION_NAME } from "./client"
import type { BiotechChunkMetadata } from "./collections"
import { generateEmbedding } from "../embeddings/generator"
import { randomUUID } from "crypto"
import { createLogHook } from "../utils/logger"

const log = createLogHook("QdrantIngestion")

export interface DocumentToIngest {
  text: string
  metadata: BiotechChunkMetadata
}

export async function ingestDocument(doc: DocumentToIngest): Promise<string> {
  try {
    log.debug("Ingesting document", { topic: doc.metadata.topic })
    const embedding = await generateEmbedding(doc.text)
    const pointId = randomUUID()
    
    await qdrantClient.upsert(COLLECTION_NAME, {
      wait: true,
      points: [
        {
          id: pointId,
          vector: embedding,
          payload: {
            text: doc.text,
            ...doc.metadata,
          },
        },
      ],
    })
    
    log.info("Document ingested successfully", { pointId })
    return pointId
  } catch (error) {
    log.error("Error ingesting document", error, { topic: doc.metadata.topic })
    throw error
  }
}

export async function ingestDocuments(docs: DocumentToIngest[]): Promise<string[]> {
  try {
    log.info("Ingesting batch of documents", { count: docs.length })
    const embeddings = await Promise.all(
      docs.map((doc) => generateEmbedding(doc.text))
    )
    
    const points = docs.map((doc, index) => ({
      id: randomUUID(),
      vector: embeddings[index],
      payload: {
        text: doc.text,
        ...doc.metadata,
      },
    }))
    
    await qdrantClient.upsert(COLLECTION_NAME, {
      wait: true,
      points,
    })
    
    log.info("Batch ingestion completed", { count: points.length })
    return points.map((p) => p.id as string)
  } catch (error) {
    log.error("Error ingesting documents", error, { count: docs.length })
    throw error
  }
}
