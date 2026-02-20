import { QUIZ_GENERATION_PROMPT, QUIZ_EVALUATION_PROMPT } from "../rag/prompts"

export function createQuizGenerationPrompt(
  content: string,
  topic: string,
  difficulty: string,
  numQuestions: number = 5
): string {
  return `${QUIZ_GENERATION_PROMPT}

Topic: ${topic}
Difficulty Level: ${difficulty}
Number of Questions: ${numQuestions}

Content to base quiz on:
${content}

Generate a quiz with ${numQuestions} questions. Include a mix of multiple-choice and short-answer questions. Return ONLY valid JSON in the specified format.`
}

export function createQuizEvaluationPrompt(
  question: string,
  correctAnswer: string,
  userAnswer: string,
  questionType: "multiple_choice" | "short_answer"
): string {
  return `${QUIZ_EVALUATION_PROMPT}

Question: ${question}
Question Type: ${questionType}
Correct Answer: ${correctAnswer}
Student Answer: ${userAnswer}

Evaluate the student's answer and return a JSON object with this structure:
{
  "isCorrect": boolean,
  "explanation": "explanation text",
  "feedback": "constructive feedback text"
}`
}
