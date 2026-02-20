import { z } from "zod"

const envSchema = z.object({
  // Clerk
  NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: z.string().min(1),
  CLERK_SECRET_KEY: z.string().min(1),
  NEXT_PUBLIC_CLERK_SIGN_IN_URL: z.string().default("/sign-in"),
  NEXT_PUBLIC_CLERK_SIGN_UP_URL: z.string().default("/sign-up"),
  NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL: z.string().default("/dashboard"),
  NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL: z.string().default("/dashboard"),

  // OpenAI
  OPENAI_API_KEY: z.string().min(1),

  // Qdrant
  QDRANT_URL: z.string().url().default("http://localhost:6333"),
  QDRANT_API_KEY: z.string().optional(),
  QDRANT_COLLECTION_NAME: z.string().default("biotech_knowledge"),

  // PostgreSQL
  DATABASE_URL: z.string().url(),

  // PostHog (optional)
  NEXT_PUBLIC_POSTHOG_KEY: z.string().optional(),
  NEXT_PUBLIC_POSTHOG_HOST: z.string().url().optional(),

  // App
  NEXT_PUBLIC_APP_URL: z.string().url().default("http://localhost:3000"),
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
})

export type Env = z.infer<typeof envSchema>

let env: Env

export function validateEnv(): Env {
  if (!env) {
    const result = envSchema.safeParse(process.env)
    
    if (!result.success) {
      const errors = result.error.errors.map((e) => `${e.path.join(".")}: ${e.message}`).join("\n")
      throw new Error(`Environment validation failed:\n${errors}`)
    }
    
    env = result.data
  }
  
  return env
}

export function getEnv(): Env {
  if (!env) {
    return validateEnv()
  }
  return env
}

// Validate on import in production
if (process.env.NODE_ENV === "production") {
  validateEnv()
}
