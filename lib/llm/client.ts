import OpenAI from "openai"

if (!process.env.OPENAI_API_KEY) {
  throw new Error("OPENAI_API_KEY environment variable is not set")
}

export const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

export async function generateCompletion(
  prompt: string,
  options?: {
    model?: string
    temperature?: number
    maxTokens?: number
    systemPrompt?: string
  }
): Promise<string> {
  try {
    const messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = []
    
    if (options?.systemPrompt) {
      messages.push({
        role: "system",
        content: options.systemPrompt,
      })
    }
    
    messages.push({
      role: "user",
      content: prompt,
    })
    
    const response = await openai.chat.completions.create({
      model: options?.model || "gpt-4o",
      messages,
      temperature: options?.temperature ?? 0.7,
      max_tokens: options?.maxTokens ?? 2000,
    })
    
    return response.choices[0]?.message?.content || ""
  } catch (error) {
    console.error("Error generating completion:", error)
    throw error
  }
}
