import { pgTable, text, timestamp, uuid, integer, jsonb, boolean, doublePrecision } from "drizzle-orm/pg-core"

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  clerkId: text("clerk_id").notNull().unique(),
  email: text("email").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
})

export const learningModules = pgTable("learning_modules", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").references(() => users.id).notNull(),
  title: text("title").notNull(),
  topic: text("topic").notNull(),
  summary: text("summary").notNull(),
  objectives: jsonb("objectives").$type<string[]>().notNull(),
  content: jsonb("content").$type<{
    sections: Array<{
      title: string
      content: string
      examples?: string[]
    }>
  }>().notNull(),
  difficulty: text("difficulty").notNull(), // beginner, intermediate, advanced
  educationLevel: text("education_level").notNull(), // school, undergrad, postgrad
  sources: jsonb("sources").$type<Array<{ title: string; url?: string; type: string }>>().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
})

export const quizzes = pgTable("quizzes", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").references(() => users.id).notNull(),
  moduleId: uuid("module_id").references(() => learningModules.id),
  title: text("title").notNull(),
  topic: text("topic").notNull(),
  difficulty: text("difficulty").notNull(),
  questions: jsonb("questions").$type<Array<{
    id: string
    type: "multiple_choice" | "short_answer"
    question: string
    options?: string[]
    correctAnswer: string
    explanation: string
  }>>().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
})

export const quizAttempts = pgTable("quiz_attempts", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").references(() => users.id).notNull(),
  quizId: uuid("quiz_id").references(() => quizzes.id).notNull(),
  answers: jsonb("answers").$type<Record<string, string>>().notNull(),
  score: doublePrecision("score").notNull(),
  totalQuestions: integer("total_questions").notNull(),
  correctAnswers: integer("correct_answers").notNull(),
  feedback: jsonb("feedback").$type<Array<{
    questionId: string
    isCorrect: boolean
    userAnswer: string
    correctAnswer: string
    explanation: string
  }>>().notNull(),
  timeSpent: integer("time_spent").notNull(), // seconds
  completedAt: timestamp("completed_at").defaultNow().notNull(),
})

export const progress = pgTable("progress", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").references(() => users.id).notNull(),
  topic: text("topic").notNull(),
  masteryLevel: doublePrecision("mastery_level").notNull().default(0), // 0-1
  totalQuizzes: integer("total_quizzes").notNull().default(0),
  correctAnswers: integer("correct_answers").notNull().default(0),
  totalAnswers: integer("total_answers").notNull().default(0),
  lastActivity: timestamp("last_activity").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
})

export const analyticsEvents = pgTable("analytics_events", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").references(() => users.id).notNull(),
  eventType: text("event_type").notNull(), // module_viewed, quiz_started, quiz_completed, etc.
  eventData: jsonb("event_data").$type<Record<string, any>>(),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
})

export const learningPaths = pgTable("learning_paths", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").references(() => users.id).notNull(),
  path: jsonb("path").$type<Array<{
    moduleId?: string
    topic?: string
    order: number
    status: "pending" | "in_progress" | "completed"
    recommendedDifficulty: string
    reason?: string
  }>>().notNull(),
  currentModuleIndex: integer("current_module_index").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
})
