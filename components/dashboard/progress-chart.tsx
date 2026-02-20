"use client"

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

interface ProgressMetrics {
  date: string
  modulesCompleted: number
  quizzesCompleted: number
  averageScore: number
}

interface ProgressChartProps {
  data: ProgressMetrics[]
}

export function ProgressChart({ data }: ProgressChartProps) {
  // Format dates for display
  const formattedData = data.map((item) => ({
    ...item,
    date: new Date(item.date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    }),
    score: Math.round(item.averageScore * 100),
  }))

  return (
    <Card className="card-glass">
      <CardHeader>
        <CardTitle>Progress Over Time</CardTitle>
        <CardDescription>Your learning activity and performance</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={formattedData}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis
              dataKey="date"
              className="text-xs"
              stroke="currentColor"
            />
            <YAxis className="text-xs" stroke="currentColor" />
            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(var(--card))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "0.5rem",
              }}
            />
            <Legend />
            <Line
              type="monotone"
              dataKey="modulesCompleted"
              stroke="#14B8A6"
              strokeWidth={2}
              name="Modules"
              dot={{ fill: "#14B8A6", r: 4 }}
            />
            <Line
              type="monotone"
              dataKey="quizzesCompleted"
              stroke="#06B6D4"
              strokeWidth={2}
              name="Quizzes"
              dot={{ fill: "#06B6D4", r: 4 }}
            />
            <Line
              type="monotone"
              dataKey="score"
              stroke="#10B981"
              strokeWidth={2}
              name="Avg Score %"
              dot={{ fill: "#10B981", r: 4 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
