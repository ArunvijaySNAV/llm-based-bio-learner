import { ingestDocuments } from "../lib/qdrant/ingestion"
import { ensureCollection } from "../lib/qdrant/collections"
import { chunkWithMetadata } from "../lib/embeddings/chunker"
import { extractMetadata } from "../lib/embeddings/metadata"
import { biotechContent } from "./content/biotech-content"

interface ContentItem {
  title: string
  topic: string
  difficulty: "beginner" | "intermediate" | "advanced"
  education_level: "school" | "undergrad" | "postgrad"
  source_type: "textbook" | "pubmed" | "preprint" | "educational"
  content: string
}

async function seedContent() {
  try {
    console.log("Starting content seeding...")
    
    // Ensure collection exists
    await ensureCollection()
    
    const documentsToIngest = []
    
    for (const item of biotechContent as ContentItem[]) {
      // Chunk the content
      const chunks = chunkWithMetadata(item.content, {
        title: item.title,
        topic: item.topic,
        difficulty: item.difficulty,
        education_level: item.education_level,
        source_type: item.source_type,
      })
      
      // Process each chunk
      for (const chunk of chunks) {
        const metadata = extractMetadata(chunk.text, {
          title: item.title,
          topic: item.topic,
          difficulty: item.difficulty,
          education_level: item.education_level,
          source_type: item.source_type,
        })
        
        documentsToIngest.push({
          text: chunk.text,
          metadata: {
            ...metadata,
            chunk_index: chunk.metadata?.chunk_index,
            total_chunks: chunk.metadata?.total_chunks,
          },
        })
      }
    }
    
    console.log(`Prepared ${documentsToIngest.length} chunks for ingestion`)
    
    // Ingest in batches to avoid overwhelming the API
    const batchSize = 10
    let ingested = 0
    
    for (let i = 0; i < documentsToIngest.length; i += batchSize) {
      const batch = documentsToIngest.slice(i, i + batchSize)
      const ids = await ingestDocuments(batch)
      ingested += ids.length
      console.log(`Ingested ${ingested}/${documentsToIngest.length} chunks...`)
      
      // Small delay to avoid rate limiting
      await new Promise((resolve) => setTimeout(resolve, 1000))
    }
    
    console.log(`Successfully seeded ${ingested} chunks into Qdrant!`)
  } catch (error) {
    console.error("Error seeding content:", error)
    process.exit(1)
  }
}

seedContent()
