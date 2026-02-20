"use client"

import { motion } from "framer-motion"
import { BookOpen, Target, Lightbulb, ExternalLink } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

interface LearningModule {
  id?: string
  title: string
  summary: string
  objectives: string[]
  sections: Array<{
    title: string
    content: string
    examples?: string[]
  }>
  keyConcepts: string[]
  sources: Array<{
    title: string
    type: string
    url?: string
  }>
}

interface ModuleViewerProps {
  module: LearningModule
}

export function ModuleViewer({ module }: ModuleViewerProps) {
  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card-glass p-6"
      >
        <h1 className="text-3xl font-bold mb-2 text-biotech-teal">{module.title}</h1>
        <p className="text-muted-foreground text-lg">{module.summary}</p>
      </motion.div>

      {/* Objectives */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Card className="card-glass">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5 text-biotech-cyan" />
              Learning Objectives
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {module.objectives.map((objective, index) => (
                <li key={index} className="flex items-start gap-2">
                  <span className="text-biotech-teal mt-1">•</span>
                  <span>{objective}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </motion.div>

      {/* Sections */}
      <div className="space-y-4">
        {module.sections.map((section, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + index * 0.1 }}
          >
            <Card className="card-glass">
              <CardHeader>
                <CardTitle className="text-xl">{section.title}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-foreground leading-relaxed whitespace-pre-wrap">
                  {section.content}
                </p>
                
                {section.examples && section.examples.length > 0 && (
                  <div className="bg-biotech-soft-green/10 rounded-lg p-4 border border-biotech-soft-green/20">
                    <div className="flex items-center gap-2 mb-2">
                      <Lightbulb className="h-4 w-4 text-biotech-soft-green" />
                      <span className="font-semibold text-biotech-soft-green">Examples</span>
                    </div>
                    <ul className="space-y-1">
                      {section.examples.map((example, exIndex) => (
                        <li key={exIndex} className="text-sm">
                          • {example}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Key Concepts */}
      {module.keyConcepts && module.keyConcepts.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="card-glass">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-biotech-teal" />
                Key Concepts
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {module.keyConcepts.map((concept, index) => (
                  <Badge key={index} variant="secondary" className="text-sm">
                    {concept}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Sources */}
      {module.sources && module.sources.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card className="card-glass">
            <CardHeader>
              <CardTitle className="text-lg">Sources</CardTitle>
              <CardDescription>References used in this module</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {module.sources.map((source, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-2 rounded-lg bg-muted/50"
                  >
                    <div className="flex items-center gap-2">
                      <ExternalLink className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">{source.title}</span>
                      <Badge variant="outline" className="text-xs">
                        {source.type}
                      </Badge>
                    </div>
                    {source.url && (
                      <a
                        href={source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-biotech-cyan hover:underline"
                      >
                        View
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  )
}
