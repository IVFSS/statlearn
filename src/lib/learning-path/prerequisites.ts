export interface LessonNode {
  slug: string
  title: string
  lectureNumber: string
  order: number
  estimatedMinutes: number
  topicTags: string[]
  prerequisiteSlugs: string[]
  unitId: string
  unitTitle: string
  unitOrder: number
}

const LESSONS: LessonNode[] = [
  {
    slug: "l01-probability-distributions",
    title: "Review of Probability Distributions",
    lectureNumber: "L01",
    order: 1,
    estimatedMinutes: 45,
    topicTags: ["probability", "distributions"],
    prerequisiteSlugs: [],
    unitId: "unit-1-probability",
    unitTitle: "Probability & Distributions",
    unitOrder: 1,
  },
  {
    slug: "l02-sampling-clt",
    title: "Sampling and Central Limit Theorem",
    lectureNumber: "L02",
    order: 2,
    estimatedMinutes: 40,
    topicTags: ["sampling", "clt"],
    prerequisiteSlugs: ["l01-probability-distributions"],
    unitId: "unit-2-sampling-inference",
    unitTitle: "Sampling & Inference",
    unitOrder: 2,
  },
  {
    slug: "l03-confidence-interval",
    title: "Confidence Interval and t Distribution",
    lectureNumber: "L03",
    order: 3,
    estimatedMinutes: 45,
    topicTags: ["confidence-interval", "t-distribution"],
    prerequisiteSlugs: ["l02-sampling-clt"],
    unitId: "unit-2-sampling-inference",
    unitTitle: "Sampling & Inference",
    unitOrder: 2,
  },
  {
    slug: "l04-hypothesis-testing-1",
    title: "Hypothesis Testing — One Sample Test",
    lectureNumber: "L04",
    order: 4,
    estimatedMinutes: 50,
    topicTags: ["hypothesis-testing", "z-test", "t-test"],
    prerequisiteSlugs: ["l03-confidence-interval"],
    unitId: "unit-3-hypothesis-testing",
    unitTitle: "Hypothesis Testing",
    unitOrder: 3,
  },
  {
    slug: "l05-hypothesis-testing-2",
    title: "Hypothesis Testing — Two Sample Tests",
    lectureNumber: "L05",
    order: 5,
    estimatedMinutes: 50,
    topicTags: ["hypothesis-testing", "two-sample", "f-test"],
    prerequisiteSlugs: ["l04-hypothesis-testing-1"],
    unitId: "unit-3-hypothesis-testing",
    unitTitle: "Hypothesis Testing",
    unitOrder: 3,
  },
  {
    slug: "l06-anova",
    title: "ANOVA",
    lectureNumber: "L06",
    order: 6,
    estimatedMinutes: 45,
    topicTags: ["anova", "experiment-design"],
    prerequisiteSlugs: ["l05-hypothesis-testing-2"],
    unitId: "unit-3-hypothesis-testing",
    unitTitle: "Hypothesis Testing",
    unitOrder: 3,
  },
  {
    slug: "l07-independence-test",
    title: "Independence Test",
    lectureNumber: "L07",
    order: 7,
    estimatedMinutes: 40,
    topicTags: ["chi-square", "independence"],
    prerequisiteSlugs: ["l06-anova"],
    unitId: "unit-3-hypothesis-testing",
    unitTitle: "Hypothesis Testing",
    unitOrder: 3,
  },
  {
    slug: "l08-non-parametric",
    title: "Non Parametric Methods",
    lectureNumber: "L08",
    order: 8,
    estimatedMinutes: 35,
    topicTags: ["non-parametric", "wilcoxon"],
    prerequisiteSlugs: ["l07-independence-test"],
    unitId: "unit-3-hypothesis-testing",
    unitTitle: "Hypothesis Testing",
    unitOrder: 3,
  },
  {
    slug: "l09-linear-regression",
    title: "Linear Regression",
    lectureNumber: "L09",
    order: 9,
    estimatedMinutes: 50,
    topicTags: ["regression", "least-squares"],
    prerequisiteSlugs: ["l08-non-parametric"],
    unitId: "unit-4-regression",
    unitTitle: "Regression & Analysis",
    unitOrder: 4,
  },
]

export function getAllLessons(): LessonNode[] {
  return LESSONS
}

export function getLessonBySlug(slug: string): LessonNode | undefined {
  return LESSONS.find((l) => l.slug === slug)
}

export function getUnits(): { id: string; title: string; order: number; lessons: LessonNode[] }[] {
  const unitMap = new Map<string, { id: string; title: string; order: number; lessons: LessonNode[] }>()
  for (const lesson of LESSONS) {
    if (!unitMap.has(lesson.unitId)) {
      unitMap.set(lesson.unitId, {
        id: lesson.unitId,
        title: lesson.unitTitle,
        order: lesson.unitOrder,
        lessons: [],
      })
    }
    unitMap.get(lesson.unitId)!.lessons.push(lesson)
  }
  return Array.from(unitMap.values()).sort((a, b) => a.order - b.order)
}

export type LessonStatus = "completed" | "in_progress" | "available" | "locked"

export function getLessonStatus(
  slug: string,
  progressMap: Record<string, { status: string }>
): LessonStatus {
  const lesson = LESSONS.find((l) => l.slug === slug)
  if (!lesson) return "locked"

  const progress = progressMap[slug]
  if (progress?.status === "completed") return "completed"
  if (progress?.status === "in_progress") return "in_progress"

  const prereqsComplete = lesson.prerequisiteSlugs.every((p) => {
    const pProgress = progressMap[p]
    return pProgress?.status === "completed"
  })

  if (prereqsComplete) return "available"
  return "locked"
}
