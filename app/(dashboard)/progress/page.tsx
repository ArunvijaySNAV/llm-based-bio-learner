"use client"

import { useEffect, useState } from "react"
import { PathVisualizer } from "@/components/learning/path-visualizer"
import { ErrorBanner } from "@/components/ui/error-banner"
import { TrendingUp, BookOpen } from "lucide-react"
import Link from "next/link"

function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-lg bg-muted/60 ${className}`} />
}

export default function ProgressPage() {
  const [path, setPath] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  async function fetchPath() {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch("/api/learning/path")
      const data = await response.json()
      if (!response.ok) throw new Error(data?.error || "Failed to load")
      setPath(data.path)
    } catch (err: any) {
      setError(err?.message || "Failed to load learning path")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchPath() }, [])

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Progress</h1>
        <p className="text-muted-foreground">Your personalized adaptive learning journey</p>
      </div>

      {error && (
        <ErrorBanner message={error} onDismiss={() => setError(null)} />
      )}

      {loading ? (
        <div className="space-y-4">
          <Skeleton className="h-40" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
        </div>
      ) : !path || !path.modules || path.modules.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-muted-foreground/30 bg-muted/10 py-20 text-center">
          <TrendingUp className="h-14 w-14 text-muted-foreground/40 mb-4" />
          <h2 className="text-xl font-semibold mb-2">No learning path yet</h2>
          <p className="text-sm text-muted-foreground max-w-xs mb-6">
            Complete a few quizzes and lessons to generate a personalized adaptive learning path.
          </p>
          <div className="flex gap-3">
            <Link
              href="/learn"
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              <BookOpen className="h-4 w-4" />
              Start Learning
            </Link>
            <button
              onClick={fetchPath}
              className="inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium hover:bg-muted transition-colors"
            >
              Retry
            </button>
          </div>
        </div>
      ) : (
        <PathVisualizer
          modules={path.modules}
          currentModuleIndex={path.currentModuleIndex}
          focusAreas={path.focusAreas}
        />
      )}
    </div>
  )
}
