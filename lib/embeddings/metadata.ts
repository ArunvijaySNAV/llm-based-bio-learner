import type { BiotechChunkMetadata } from "../qdrant/collections"

export function extractMetadata(
  content: string,
  source: {
    title?: string
    url?: string
    topic?: string
    difficulty?: "beginner" | "intermediate" | "advanced"
    education_level?: "school" | "undergrad" | "postgrad"
    source_type?: "textbook" | "pubmed" | "preprint" | "educational"
  }
): BiotechChunkMetadata {
  return {
    topic: source.topic || "general_biotechnology",
    difficulty: source.difficulty || "intermediate",
    education_level: source.education_level || "undergrad",
    source: source.source_type || "educational",
    title: source.title,
    url: source.url,
  }
}
