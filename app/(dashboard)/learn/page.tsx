"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ModuleViewer } from "@/components/learning/module-viewer"
import { ErrorBanner } from "@/components/ui/error-banner"
import { Loader2, FlaskConical, ShieldCheck } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"

export default function LearnPage() {
  const [loading, setLoading] = useState(false)
  const [module, setModule] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)
  const [topic, setTopic] = useState("")
  const [studentLevel, setStudentLevel] = useState<"school" | "undergrad" | "postgrad">("undergrad")
  const [interests, setInterests] = useState("")

  const handleGenerate = async () => {
    if (!topic.trim()) return

    setLoading(true)
    setError(null)
    try {
      const response = await fetch("/api/modules/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: topic.trim(),
          studentLevel,
          interests: interests.split(",").map((i) => i.trim()).filter(Boolean),
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data?.error || "Failed to generate module")
      }

      setModule(data.module)
    } catch (err: any) {
      const msg = err?.message || "Failed to generate module. Please try again."
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">Learn</h1>
          <p className="text-muted-foreground">
            Generate personalized learning modules on biotechnology topics
          </p>
        </div>
      </div>

      {/* Safety disclaimer */}
      <div className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-sm text-emerald-400">
        <ShieldCheck className="h-4 w-4 shrink-0" />
        <span>
          <strong>Educational content only.</strong> This platform provides conceptual biotech education and does not include laboratory or experimental procedures.
        </span>
      </div>

      <AnimatePresence mode="wait">
        {!module ? (
          <motion.div
            key="form"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            <Card className="card-glass max-w-2xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FlaskConical className="h-5 w-5 text-primary" />
                  Create Learning Module
                </CardTitle>
                <CardDescription>
                  Enter a topic and we'll generate a personalized learning module for you
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {error && (
                  <ErrorBanner
                    message={error}
                    onDismiss={() => setError(null)}
                  />
                )}

                <div>
                  <label className="text-sm font-medium mb-2 block">Topic</label>
                  <input
                    type="text"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && !loading && topic.trim() && handleGenerate()}
                    placeholder="e.g., DNA structure, protein synthesis, CRISPR"
                    className="w-full px-3 py-2 border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/40"
                    disabled={loading}
                  />
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Education Level</label>
                  <select
                    value={studentLevel}
                    onChange={(e) => setStudentLevel(e.target.value as any)}
                    className="w-full px-3 py-2 border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/40"
                    disabled={loading}
                  >
                    <option value="school">School</option>
                    <option value="undergrad">Undergraduate</option>
                    <option value="postgrad">Postgraduate</option>
                  </select>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Interests <span className="text-muted-foreground">(comma-separated, optional)</span>
                  </label>
                  <input
                    type="text"
                    value={interests}
                    onChange={(e) => setInterests(e.target.value)}
                    placeholder="e.g., genetics, molecular biology"
                    className="w-full px-3 py-2 border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/40"
                    disabled={loading}
                  />
                </div>

                <Button
                  onClick={handleGenerate}
                  disabled={loading || !topic.trim()}
                  className="w-full"
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Generating module… this may take 20–30 seconds
                    </>
                  ) : (
                    "Generate Module"
                  )}
                </Button>

                {loading && (
                  <p className="text-xs text-center text-muted-foreground">
                    🧬 Retrieving biotech knowledge and crafting your module with GPT-4…
                  </p>
                )}
              </CardContent>
            </Card>
          </motion.div>
        ) : (
          <motion.div
            key="module"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
          >
            <Button
              variant="outline"
              onClick={() => {
                setModule(null)
                setTopic("")
                setError(null)
              }}
              className="mb-4"
            >
              ← Create New Module
            </Button>
            <ModuleViewer module={module} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
