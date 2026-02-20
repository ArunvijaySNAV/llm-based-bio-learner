import { MODULE_GENERATION_PROMPT } from "../rag/prompts"

export function createModuleGenerationPrompt(
  topic: string,
  studentLevel: string,
  interests: string[],
  context: Array<{ text: string; metadata: Record<string, any> }>
): string {
  const contextText = context
    .map((item, index) => {
      const source = item.metadata.title || `Source ${index + 1}`
      return `[Source ${index + 1}: ${source}]\n${item.text}`
    })
    .join("\n\n")

  const interestsText = interests.length > 0 
    ? `Student interests: ${interests.join(", ")}`
    : ""

  return `${MODULE_GENERATION_PROMPT}

Topic: ${topic}
Student Level: ${studentLevel}
${interestsText}

Context from knowledge base:
${contextText}

Generate a comprehensive learning module in JSON format with this structure:
{
  "title": "Module title",
  "summary": "2-3 sentence summary",
  "objectives": ["objective 1", "objective 2", "objective 3"],
  "sections": [
    {
      "title": "Section title",
      "content": "Detailed educational content explaining concepts",
      "examples": ["example 1", "example 2"]
    }
  ],
  "keyConcepts": ["concept 1", "concept 2", "concept 3"],
  "sources": [
    {
      "title": "Source title",
      "type": "textbook|pubmed|preprint|educational"
    }
  ]
}

Ensure all content is educational and concept-focused. Do not include any protocols or procedures.`
}
