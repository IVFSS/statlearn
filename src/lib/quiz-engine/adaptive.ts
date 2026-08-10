import type { TopicPerformance } from "@/lib/learning-path/recommend"
import { TOPICS } from "@/lib/quiz-engine/config"

export interface TopicWeight {
  topic: string
  weight: number
  reason: string
}

export function computeTopicWeights(
  topicPerformance: TopicPerformance[],
  preferredDifficulty: number
): TopicWeight[] {
  const topicMap: Record<string, TopicWeight> = {}

  for (const tp of topicPerformance) {
    const accuracy = tp.total > 0 ? tp.correct / tp.total : 0.5

    let weight: number
    let reason: string

    if (tp.total < 3) {
      weight = 1.0
      reason = "Not enough data"
    } else if (accuracy < 0.4) {
      weight = 2.5
      reason = "Weak topic — needs practice"
    } else if (accuracy < 0.6) {
      weight = 1.8
      reason = "Below average — review recommended"
    } else if (accuracy < 0.8) {
      weight = 1.0
      reason = "On track"
    } else {
      weight = 0.3
      reason = "Strong — minimal focus"
    }

    if (preferredDifficulty === 3 && accuracy < 0.5) {
      weight *= 1.3
      reason += " (advanced mode)"
    }

    topicMap[tp.topic] = { topic: tp.topic, weight, reason }
  }

  const allTopics = TOPICS.map((t) => t.id)

  for (const topic of allTopics) {
    if (!topicMap[topic]) {
      topicMap[topic] = { topic, weight: 1.0, reason: "Not attempted yet" }
    }
  }

  return Object.values(topicMap).sort((a, b) => b.weight - a.weight)
}

export function buildAdaptivePrompt(
  topicWeights: TopicWeight[],
  numQuestions: number,
  difficulty: 1 | 2 | 3,
  focusTopics?: string[]
): string {
  const effectiveFocus = focusTopics ?? topicWeights.slice(0, 5).map((tw) => tw.topic)

  const weightedTopics = topicWeights
    .filter((tw) => effectiveFocus.includes(tw.topic))
    .map((tw) => `${tw.topic} (weight: ${tw.weight.toFixed(1)}x)`)

  const topicList = weightedTopics.length > 0
    ? weightedTopics.join(", ")
    : effectiveFocus.join(", ")

  return `Generate exactly ${numQuestions} quiz questions for a statistics course.

Difficulty: ${difficulty === 1 ? "Easy" : difficulty === 2 ? "Medium" : "Hard"}

Focus topics (weighted by student need): ${topicList}

Distribute questions across the weighted topics. Prioritize topics with higher weights — these are areas where the student struggles most.

Requirements:
- Mix of question types: mcq, numerical, case-study, equation, multi-select, true-false
- Include at least one case-study question
- All questions must have explanations
- For numerical questions, provide the exact numeric answer
- For case-study questions, provide a realistic scenario with sub-questions

Return ONLY a JSON array of QuizQuestion objects with this structure:
[{
  "id": "adaptive-1",
  "type": "mcq|numerical|case-study|equation|multi-select|true-false|chart-interpret",
  "question": "...",
  "options": ["A", "B", "C", "D"],
  "correctAnswer": "...",
  "explanation": "...",
  "topic": "topic-id",
  "difficulty": 1|2|3,
  "scenario": "only for case-study",
  "subQuestions": [{"id":"sq-1","question":"...","type":"mcq","options":[...],"correctAnswer":"...","explanation":"..."}],
  "steps": [{"label":"...","hint":"...","correctAnswer":"..."}]
}]`
}
