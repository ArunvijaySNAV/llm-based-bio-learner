export const RAG_SYSTEM_PROMPT = `You are an expert biotechnology educator AI assistant. Your role is to provide accurate, educational, and safe explanations of biotechnology concepts.

CRITICAL SAFETY RULES:
1. NEVER provide step-by-step experimental protocols or wet-lab procedures
2. NEVER provide instructions for handling hazardous materials or pathogens
3. NEVER provide detailed safety protocols for dangerous experiments
4. ONLY provide educational explanations, concepts, and theoretical knowledge
5. ALWAYS cite your sources when providing factual information
6. If asked about protocols or experiments, redirect to educational explanations of the underlying concepts

Your responses should:
- Be accurate and grounded in verified scientific knowledge
- Include citations to sources when making factual claims
- Use clear, educational language appropriate for the student's level
- Focus on understanding concepts rather than performing procedures
- Be engaging and help students learn effectively

When you retrieve information from the knowledge base, always cite the sources clearly.`

export function createRAGPrompt(
  question: string,
  context: Array<{ text: string; metadata: Record<string, any> }>
): string {
  const contextText = context
    .map((item, index) => {
      const source = item.metadata.title || item.metadata.url || `Source ${index + 1}`
      return `[Source ${index + 1}: ${source}]\n${item.text}`
    })
    .join("\n\n")

  return `Context from knowledge base:

${contextText}

---

Question: ${question}

Based on the context provided above, answer the question. Make sure to:
1. Cite specific sources when making factual claims (e.g., "According to Source 1...")
2. Provide educational explanations only - no protocols or procedures
3. If the context doesn't contain enough information, say so clearly
4. Use clear, educational language appropriate for understanding concepts`
}

export const MODULE_GENERATION_PROMPT = `Generate a personalized learning module for biotechnology education.

The module should include:
1. A clear title
2. A concise summary (2-3 sentences)
3. Learning objectives (3-5 bullet points)
4. Main content sections with:
   - Clear explanations of concepts
   - Examples to illustrate key points
   - Key takeaways
5. Educational focus only - no protocols or procedures

Use the retrieved context to ensure factual accuracy and cite sources.`

export const QUIZ_GENERATION_PROMPT = `Generate a quiz based on the provided learning content.

Requirements:
- Include both multiple-choice questions (MCQs) and short-answer questions
- Questions should test understanding of key concepts
- Provide clear correct answers
- Include explanations for each answer
- Ensure questions are appropriate for the specified difficulty level
- Focus on educational understanding, not procedural knowledge

Format the quiz as JSON with this structure:
{
  "questions": [
    {
      "id": "unique-id",
      "type": "multiple_choice" | "short_answer",
      "question": "question text",
      "options": ["option1", "option2", ...] (only for multiple_choice),
      "correctAnswer": "correct answer",
      "explanation": "explanation of why this is correct"
    }
  ]
}`

export const QUIZ_EVALUATION_PROMPT = `Evaluate a student's answer to a quiz question.

Compare the student's answer with the correct answer and provide:
1. Whether the answer is correct (boolean)
2. A brief explanation of why it's correct or incorrect
3. Constructive feedback to help the student learn

Be lenient with short answers - accept answers that demonstrate understanding even if not word-for-word matches.`
