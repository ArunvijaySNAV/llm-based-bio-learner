"use client"

import { AlertCircle, X } from "lucide-react"
import { useState } from "react"

interface ErrorBannerProps {
    message: string
    onDismiss?: () => void
}

export function ErrorBanner({ message, onDismiss }: ErrorBannerProps) {
    const [visible, setVisible] = useState(true)

    if (!visible) return null

    return (
        <div className="flex items-start gap-3 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span className="flex-1">{message}</span>
            <button
                onClick={() => {
                    setVisible(false)
                    onDismiss?.()
                }}
                className="ml-auto shrink-0 rounded p-0.5 opacity-70 hover:opacity-100"
                aria-label="Dismiss"
            >
                <X className="h-3.5 w-3.5" />
            </button>
        </div>
    )
}
