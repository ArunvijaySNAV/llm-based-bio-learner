"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"

interface QuestionCardProps {
  question: {
    id: string
    type: "multiple_choice" | "short_answer"
    question: string
    options?: string[]
    correctAnswer: string
    explanation: string
  }
  answer: string
  onAnswer: (answer: string) => void
}

export function QuestionCard({ question, answer, onAnswer }: QuestionCardProps) {
  if (question.type === "multiple_choice") {
    return (
      <Card className="card-glass">
        <CardHeader>
          <CardTitle className="text-lg">{question.question}</CardTitle>
        </CardHeader>
        <CardContent>
          <RadioGroup value={answer} onValueChange={onAnswer}>
            {question.options?.map((option, index) => (
              <div key={index} className="flex items-center space-x-2 p-2 rounded-lg hover:bg-muted/50">
                <RadioGroupItem value={option} id={`option-${index}`} />
                <Label htmlFor={`option-${index}`} className="flex-1 cursor-pointer">
                  {option}
                </Label>
              </div>
            ))}
          </RadioGroup>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="card-glass">
      <CardHeader>
        <CardTitle className="text-lg">{question.question}</CardTitle>
      </CardHeader>
      <CardContent>
        <Input
          value={answer}
          onChange={(e) => onAnswer(e.target.value)}
          placeholder="Type your answer here..."
          className="w-full"
        />
      </CardContent>
    </Card>
  )
}
