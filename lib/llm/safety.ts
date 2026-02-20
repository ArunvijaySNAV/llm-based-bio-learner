const DANGEROUS_KEYWORDS = [
  "step-by-step protocol",
  "wet lab protocol",
  "experimental procedure",
  "laboratory protocol",
  "safety protocol",
  "hazardous materials",
  "chemical synthesis",
  "biosafety level",
  "pathogen handling",
  "infectious agent",
  "bioweapon",
  "toxin production",
  "genetic modification protocol",
  "CRISPR protocol",
  "gene editing protocol",
]

const SAFE_PATTERNS = [
  /educational/i,
  /concept/i,
  /theory/i,
  /principle/i,
  /overview/i,
  /introduction/i,
]

export function checkContentSafety(content: string): {
  isSafe: boolean
  reason?: string
} {
  const lowerContent = content.toLowerCase()
  
  // Check for dangerous keywords
  for (const keyword of DANGEROUS_KEYWORDS) {
    if (lowerContent.includes(keyword.toLowerCase())) {
      return {
        isSafe: false,
        reason: `Content contains potentially unsafe keyword: ${keyword}`,
      }
    }
  }
  
  // Check if content is educational (should contain educational language)
  const hasEducationalContext = SAFE_PATTERNS.some((pattern) =>
    pattern.test(content)
  )
  
  if (!hasEducationalContext && content.length > 500) {
    // For longer content, require educational context
    return {
      isSafe: false,
      reason: "Content lacks clear educational context",
    }
  }
  
  return { isSafe: true }
}

export function sanitizeContent(content: string): string {
  // Remove any protocol-like structures
  let sanitized = content
  
  // Remove numbered step lists that look like protocols
  sanitized = sanitized.replace(
    /^\d+\.\s*(?:Step|Procedure|Protocol|Method):.*$/gim,
    ""
  )
  
  // Remove safety warnings that might indicate dangerous content
  sanitized = sanitized.replace(
    /⚠️|WARNING|CAUTION|DANGER|HAZARD/gi,
    ""
  )
  
  return sanitized.trim()
}

export function validateEducationalContent(content: string): {
  isValid: boolean
  warnings: string[]
} {
  const warnings: string[] = []
  const safetyCheck = checkContentSafety(content)
  
  if (!safetyCheck.isSafe) {
    warnings.push(safetyCheck.reason || "Content safety check failed")
  }
  
  // Check for educational value
  const educationalIndicators = [
    "explain",
    "understand",
    "learn",
    "concept",
    "principle",
    "theory",
    "example",
  ]
  
  const hasEducationalValue = educationalIndicators.some((indicator) =>
    content.toLowerCase().includes(indicator)
  )
  
  if (!hasEducationalValue) {
    warnings.push("Content may lack educational value")
  }
  
  return {
    isValid: warnings.length === 0,
    warnings,
  }
}
