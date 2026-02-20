"use client"

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

interface TopicMastery {
  topic: string
  masteryLevel: number
  totalQuizzes: number
  averageScore: number
}

interface MasteryChartProps {
  data: TopicMastery[]
}

export function MasteryChart({ data }: MasteryChartProps) {
  const formattedData = data
    .map((item) => ({
      ...item,
      topic: item.topic.replace(/_/g, " "),
      mastery: Math.round(item.masteryLevel * 100),
      avgScore: Math.round(item.averageScore * 100),
    }))
    .sort((a, b) => b.mastery - a.mastery)
    .slice(0, 10) // Top 10 topics

  return (
    <Card className="card-glass">
      <CardHeader>
        <CardTitle>Topic Mastery</CardTitle>
        <CardDescription>Your mastery level across different topics</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={formattedData}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis
              dataKey="topic"
              className="text-xs"
              stroke="currentColor"
              angle={-45}
              textAnchor="end"
              height={80}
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
            <Bar
              dataKey="mastery"
              fill="#14B8A6"
              name="Mastery %"
              radius={[8, 8, 0, 0]}
            />
            <Bar
              dataKey="avgScore"
              fill="#06B6D4"
              name="Avg Score %"
              radius={[8, 8, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
