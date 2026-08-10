/**
 * Robust JSON extraction from LLM responses.
 * Priority: simple, reliable, handles everything Llama throws at it.
 */

export function extractJSON<T>(raw: string): T | null {
  if (!raw || typeof raw !== "string") return null

  // Try direct parse first (fast path)
  const direct = tryParse<T>(raw.trim())
  if (direct !== null) return direct

  // Strip markdown fences
  let s = raw.replace(/```(?:json)?\s*/gi, "").replace(/```\s*/g, "").trim()

  const direct2 = tryParse<T>(s)
  if (direct2 !== null) return direct2

  // Find the first { or [ and extract from there
  const extracted = extractByBrackets(s)
  if (extracted !== null) {
    const parsed = tryParse<T>(extracted)
    if (parsed !== null) return parsed

    // Try fixing the extracted chunk
    const fixed = fixCommonIssues(extracted)
    const parsed2 = tryParse<T>(fixed)
    if (parsed2 !== null) return parsed2
  }

  // Last resort: try the whole string with all fixes
  const fixedAll = fixCommonIssues(s)
  const parsed3 = tryParse<T>(fixedAll)
  if (parsed3 !== null) return parsed3

  // Try extracting from the fixed string
  const extracted2 = extractByBrackets(fixedAll)
  if (extracted2 !== null) {
    return tryParse<T>(extracted2)
  }

  return null
}

function tryParse<T>(s: string): T | null {
  try { return JSON.parse(s) as T } catch { return null }
}

function extractByBrackets(s: string): string | null {
  // Find first { or [
  for (let i = 0; i < Math.min(s.length, 500); i++) {
    if (s[i] === "{" || s[i] === "[") {
      const open = s[i]
      const close = open === "{" ? "}" : "]"
      let depth = 0
      let inStr = false
      let escaped = false

      for (let j = i; j < s.length; j++) {
        const c = s[j]

        if (escaped) { escaped = false; continue }

        if (c === "\\" && inStr) { escaped = true; continue }

        if (c === '"') { inStr = !inStr; continue }

        if (inStr) continue

        if (c === open) depth++
        if (c === close) {
          depth--
          if (depth === 0) {
            return s.substring(i, j + 1)
          }
        }
      }

      // Truncated JSON — try to close open structures
      return tryCloseJSON(s.substring(i))
    }
  }
  return null
}

function tryCloseJSON(s: string): string | null {
  // Count open brackets/braces
  let braces = 0
  let brackets = 0
  let inStr = false
  let escaped = false

  for (let i = 0; i < s.length; i++) {
    const c = s[i]
    if (escaped) { escaped = false; continue }
    if (c === "\\" && inStr) { escaped = true; continue }
    if (c === '"') { inStr = !inStr; continue }
    if (inStr) continue
    if (c === "{") braces++
    if (c === "}") braces--
    if (c === "[") brackets++
    if (c === "]") brackets--
  }

  // Close open structures
  let closing = ""
  while (braces > 0) { closing += "}"; braces-- }
  while (brackets > 0) { closing += "]"; brackets-- }

  if (closing) {
    const attempt = s + closing
    if (tryParse(attempt) !== null) return attempt
  }

  return null
}

function fixCommonIssues(s: string): string {
  let result = s

  // Fix bad escapes: backslash followed by invalid JSON escape char
  result = result.replace(/\\([^"\\\/bfnrtu\n])/g, "$1")

  // Fix trailing commas: ,} or ,]
  result = result.replace(/,\s*([}\]])/g, "$1")

  // Fix literal newlines inside strings
  result = fixNewlinesInStrings(result)

  // Fix single-quoted strings (only if no double quotes exist)
  if (!result.includes('"')) {
    result = result.replace(/'/g, '"')
  }

  // Remove // comments (but not inside strings)
  result = removeComments(result)

  return result
}

function fixNewlinesInStrings(s: string): string {
  let result = ""
  let inStr = false

  for (let i = 0; i < s.length; i++) {
    const c = s[i]

    if (c === '"' && (i === 0 || s[i - 1] !== "\\")) {
      inStr = !inStr
      result += c
      continue
    }

    if (inStr) {
      if (c === "\n") { result += "\\n"; continue }
      if (c === "\r") { result += "\\r"; continue }
      if (c === "\t") { result += "\\t"; continue }
    }

    result += c
  }

  return result
}

function removeComments(s: string): string {
  // Remove single-line // comments outside strings
  let result = ""
  let inStr = false

  for (let i = 0; i < s.length; i++) {
    const c = s[i]

    if (c === '"' && (i === 0 || s[i - 1] !== "\\")) {
      inStr = !inStr
      result += c
      continue
    }

    if (!inStr && c === "/" && s[i + 1] === "/") {
      // Skip to end of line
      while (i < s.length && s[i] !== "\n") i++
      if (i < s.length) result += "\n"
      continue
    }

    if (!inStr && c === "/" && s[i + 1] === "*") {
      // Skip to */
      i += 2
      while (i < s.length - 1 && !(s[i] === "*" && s[i + 1] === "/")) i++
      i++
      continue
    }

    result += c
  }

  return result
}
