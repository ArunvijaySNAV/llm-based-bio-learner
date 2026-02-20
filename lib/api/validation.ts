/**
 * Shared API input validation helpers.
 * Keep validation LENIENT — reject only clearly invalid inputs.
 */
import { trackEvent } from "@/lib/analytics/tracker"

/** Log a safety constraint event via the existing analytics pipeline (Phase 8.2) */
export async function logSafetyEvent(
    userId: string,
    trigger: string,
    topic: string
): Promise<void> {
    await trackEvent(userId, "safety_constraint_applied", {
        trigger,
        topic,
        timestamp: new Date().toISOString(),
    }).catch(() => { }) // never crash on analytics failure
}

const BLOCKED_TERMS = [
    "bioweapon", "nerve agent", "toxin synthesis", "pathogen protocol",
    "chemical weapon", "weaponize", "poison formula",
]

export interface ValidationResult {
    ok: boolean
    error?: string
}

/** Validate a free-text topic field */
export function validateTopic(topic: unknown): ValidationResult {
    if (!topic || typeof topic !== "string") {
        return { ok: false, error: "Topic is required." }
    }

    const trimmed = topic.trim()

    if (trimmed.length < 2) {
        return { ok: false, error: "Topic must be at least 2 characters." }
    }

    if (trimmed.length > 200) {
        return { ok: false, error: "Topic is too long (max 200 characters)." }
    }

    const lower = trimmed.toLowerCase()
    for (const term of BLOCKED_TERMS) {
        if (lower.includes(term)) {
            return {
                ok: false,
                error:
                    "This platform provides conceptual biotech education only. Please choose an educational topic.",
            }
        }
    }

    return { ok: true }
}

/** Validate difficulty enum */
export function validateDifficulty(
    difficulty: unknown,
    allowed = ["beginner", "intermediate", "advanced"]
): ValidationResult {
    if (!difficulty) return { ok: true } // optional field — default applied downstream
    if (!allowed.includes(String(difficulty))) {
        return {
            ok: false,
            error: `Difficulty must be one of: ${allowed.join(", ")}.`,
        }
    }
    return { ok: true }
}

/** Validate student level enum */
export function validateStudentLevel(level: unknown): ValidationResult {
    const allowed = ["school", "undergrad", "postgrad"]
    if (!level) return { ok: true } // optional
    if (!allowed.includes(String(level))) {
        return {
            ok: false,
            error: `Education level must be one of: ${allowed.join(", ")}.`,
        }
    }
    return { ok: true }
}
