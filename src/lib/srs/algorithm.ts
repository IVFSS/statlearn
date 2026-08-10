export interface SRSResult {
  easeFactor: number
  intervalDays: number
  nextReviewAt: Date
  status: "pending" | "reviewed" | "mastered"
}

const MIN_EASE_FACTOR = 1.3
const INITIAL_EASE_FACTOR = 2.5
const MASTERY_THRESHOLD_DAYS = 30

export function calculateNextReview(
  correct: boolean,
  currentEaseFactor: number,
  currentIntervalDays: number,
  reviewCount: number
): SRSResult {
  let newEaseFactor = currentEaseFactor
  let newIntervalDays = currentIntervalDays

  if (correct) {
    // Correct: increase interval
    if (reviewCount === 0) {
      newIntervalDays = 1
    } else if (reviewCount === 1) {
      newIntervalDays = 3
    } else {
      newIntervalDays = Math.round(currentIntervalDays * currentEaseFactor)
    }
    newEaseFactor = Math.max(MIN_EASE_FACTOR, currentEaseFactor + 0.1)
  } else {
    // Wrong: reset interval, decrease ease factor
    newIntervalDays = 1
    newEaseFactor = Math.max(MIN_EASE_FACTOR, currentEaseFactor - 0.2)
  }

  const nextReviewAt = new Date()
  nextReviewAt.setDate(nextReviewAt.getDate() + newIntervalDays)

  const status = newIntervalDays >= MASTERY_THRESHOLD_DAYS ? "mastered" : "reviewed"

  return {
    easeFactor: newEaseFactor,
    intervalDays: newIntervalDays,
    nextReviewAt,
    status,
  }
}

export function getInitialSRS() {
  return {
    easeFactor: INITIAL_EASE_FACTOR,
    intervalDays: 1,
    nextReviewAt: new Date(), // Due immediately
    status: "pending" as const,
  }
}