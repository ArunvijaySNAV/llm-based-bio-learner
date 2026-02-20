export interface Chunk {
  text: string
  metadata?: Record<string, any>
}

export function chunkText(
  text: string,
  chunkSize: number = 1000,
  overlap: number = 200
): string[] {
  const chunks: string[] = []
  const sentences = text.split(/[.!?]\s+/)
  
  let currentChunk = ""
  
  for (const sentence of sentences) {
    const sentenceWithPunctuation = sentence.trim() + "."
    
    if (currentChunk.length + sentenceWithPunctuation.length <= chunkSize) {
      currentChunk += (currentChunk ? " " : "") + sentenceWithPunctuation
    } else {
      if (currentChunk) {
        chunks.push(currentChunk.trim())
      }
      
      // Start new chunk with overlap
      if (overlap > 0 && chunks.length > 0) {
        const words = currentChunk.split(/\s+/)
        const overlapWords = words.slice(-Math.floor(overlap / 10))
        currentChunk = overlapWords.join(" ") + " " + sentenceWithPunctuation
      } else {
        currentChunk = sentenceWithPunctuation
      }
    }
  }
  
  if (currentChunk.trim()) {
    chunks.push(currentChunk.trim())
  }
  
  return chunks.filter((chunk) => chunk.length > 0)
}

export function chunkWithMetadata(
  text: string,
  metadata: Record<string, any>,
  chunkSize: number = 1000,
  overlap: number = 200
): Array<Chunk> {
  const chunks = chunkText(text, chunkSize, overlap)
  
  return chunks.map((chunk, index) => ({
    text: chunk,
    metadata: {
      ...metadata,
      chunk_index: index,
      total_chunks: chunks.length,
    },
  }))
}
