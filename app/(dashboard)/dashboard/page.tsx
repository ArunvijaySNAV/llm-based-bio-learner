"use client"

import { useEffect, useState } from "react"
import { MetricsCards } from "@/components/dashboard/metrics-cards"
import { ProgressChart } from "@/components/dashboard/progress-chart"
import { MasteryChart } from "@/components/dashboard/mastery-chart"
import { WeakTopics } from "@/components/dashboard/weak-topics"
import { ErrorBanner } from "@/components/ui/error-banner"
import { BookOpen, ShieldCheck } from "lucide-react"
import Link from "next/link"

interface DashboardData {
  progress: Array<{
    date: string
    modulesCompleted: number
    quizzesCompleted: number
    averageScore: number
  }>
  mastery: Array<{
    topic: string
    masteryLevel: number
    totalQuizzes: number
    averageScore: number
  }>
  weakTopics: Array<{
    topic: string
    masteryLevel: number
    lastActivity: string
    recommendation: string
  }>
  stats: {
    totalModules: number
    totalQuizzes: number
    averageScore: number
    totalTimeSpent: number
  }
}

// Skeleton pulse block
function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div className={`animate-pulse rounded-lg bg-muted/60 ${className}`} />
  )
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      {/* Stats cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <Skeleton key={i} className="h-28" />
        ))}
      </div>
      {/* Charts */}
      <div className="grid gap-6 md:grid-cols-2">
        <Skeleton className="h-64" />
        <Skeleton className="h-64" />
      </div>
      {/* Weak topics */}
      <Skeleton className="h-40" />
    </div>
  )
}

function EmptyDashboard() {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-muted-foreground/30 bg-muted/10 py-20 text-center">
      <BookOpen className="h-14 w-14 text-muted-foreground/40 mb-4" />
      <h2 className="text-xl font-semibold mb-2">No activity yet</h2>
      <p className="text-sm text-muted-foreground max-w-xs mb-6">
        Generate a learning module or take a quiz to see your progress and analytics here.
      </p>
      <div className="flex gap-3">
        <Link
          href="/learn"
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
        >
          Start Learning
        </Link>
        <Link
          href="/quiz"
          className="inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium hover:bg-muted transition-colors"
        >
          Take a Quiz
        </Link>
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchData() {
      try {
        const response = await fetch("/api/analytics/metrics?days=30")
        const result = await response.json()

        if (!response.ok) {
          throw new Error(result?.error || "Failed to load dashboard data")
        }

        setData(result)
      } catch (err: any) {
        setError(err?.message || "Failed to load dashboard data")
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  const hasActivity =
    data &&
    (data.stats.totalModules > 0 ||
      data.stats.totalQuizzes > 0 ||
      data.mastery.length > 0)

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">Dashboard</h1>
          <p className="text-muted-foreground">
            Track your learning progress and performance
          </p>
        </div>
      </div>

      {/* Safety notice */}
      <div className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-sm text-emerald-400">
        <ShieldCheck className="h-4 w-4 shrink-0" />
        <span>
          <strong>Educational content only.</strong> This platform provides conceptual biotech education and does not include laboratory or experimental procedures.
        </span>
      </div>

      {error && (
        <ErrorBanner
          message={error}
          onDismiss={() => setError(null)}
        />
      )}

      {loading ? (
        <DashboardSkeleton />
      ) : !data || !hasActivity ? (
        <div className="space-y-6">
          {data && (
            <MetricsCards stats={data.stats} />
          )}
          <EmptyDashboard />
        </div>
      ) : (
        <div className="space-y-6">
          <MetricsCards stats={data.stats} />

          <div className="grid gap-6 md:grid-cols-2">
            <ProgressChart data={data.progress} />
            <MasteryChart data={data.mastery} />
          </div>

          <WeakTopics topics={data.weakTopics} />
        </div>
      )}
    </div>
  )
}
