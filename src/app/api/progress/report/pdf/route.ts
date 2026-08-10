import { NextResponse } from "next/server"
import { auth } from "@/lib/auth/auth"
import { prisma } from "@/lib/db/prisma"
import { ACHIEVEMENTS } from "@/lib/gamification/achievements"
import { loadCourseIndex } from "@/lib/domain/content/loader"

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;")
}

function formatMs(ms: number): string {
  const totalMinutes = Math.floor(ms / 60000)
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  if (hours > 0) return `${hours}h ${minutes}m`
  return `${minutes}m`
}

function formatDate(d: Date): string {
  return d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })
}

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return new NextResponse("Unauthorized", { status: 401 })
  }

  const userId = session.user.id

  try {
  const [user, lessons, exercises, quizResults, profile, userAchievements] =
    await Promise.all([
      prisma.user.findUnique({ where: { id: userId }, select: { name: true, email: true, createdAt: true } }),
      prisma.lessonProgress.findMany({ where: { userId } }),
      prisma.exerciseAttempt.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 10 }),
      prisma.quizResult.findMany({ where: { userId } }),
      prisma.userProfile.findUnique({ where: { userId } }),
      prisma.userAchievement.findMany({ where: { userId } }),
    ])

  const course = loadCourseIndex("comp1016")
  const allLessonSlugs: string[] = course.units.flatMap((u) => u.lessons.map((l) => l.slug))
  const totalLessons = allLessonSlugs.length
  const completedLessons = lessons.filter((lp: { status: string }) => lp.status === "completed").length

  const totalExercises = (await prisma.exerciseAttempt.aggregate({ where: { userId }, _count: { id: true } }))._count.id
  const totalCorrect = (await prisma.exerciseAttempt.aggregate({ where: { userId, correct: true }, _count: { id: true } }))._count.id
  const overallAccuracy = totalExercises > 0 ? Math.round((totalCorrect / totalExercises) * 100) : 0
  const totalTimeSpentMs = lessons.reduce((sum: number, l: { timeSpentMs: number }) => sum + l.timeSpentMs, 0)

  const topicStats: Record<string, { correct: number; total: number }> = {}
  for (const qr of quizResults) {
    let results: { topic?: string; correct?: boolean }[] = []
    try { results = JSON.parse(qr.results || "[]") } catch { /* skip */ }
    for (const r of results) {
      if (!r.topic) continue
      if (!topicStats[r.topic]) topicStats[r.topic] = { correct: 0, total: 0 }
      topicStats[r.topic].total++
      if (r.correct) topicStats[r.topic].correct++
    }
  }
  const topicAccuracy = Object.entries(topicStats).map(([topic, stats]) => ({
    topic,
    correct: stats.correct,
    total: stats.total,
    accuracy: stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0,
  }))

  const unlockedAchievements = ACHIEVEMENTS.filter((a) =>
    userAchievements.some((ua) => ua.achievementId === a.id)
  )

  const lessonMap = new Map<string, (typeof lessons)[number]>(lessons.map((l) => [l.lessonSlug, l]))

  const lessonRows = allLessonSlugs.map((slug: string, i: number) => {
    const lp = lessonMap.get(slug)
    const courseLesson = course.units.flatMap((u) => u.lessons).find((l) => l.slug === slug)
    const status = (lp as { status: string } | undefined)?.status ?? "not_started"
    const mastery = (lp as { masteryPercent: number } | undefined)?.masteryPercent ?? 0
    const time = (lp as { timeSpentMs: number } | undefined)?.timeSpentMs ?? 0
    const statusLabel = status === "completed" ? "Completed" : status === "in_progress" ? "In Progress" : "Not Started"
    const statusClass = status === "completed" ? "status-completed" : status === "in_progress" ? "status-progress" : "status-not-started"
    return `<tr>
      <td>${i + 1}</td>
      <td>${escapeHtml(courseLesson?.title ?? slug)}</td>
      <td><span class="status-badge ${statusClass}">${statusLabel}</span></td>
      <td>${mastery}%</td>
      <td>${formatMs(time)}</td>
    </tr>`
  }).join("\n")

  const topicRows = topicAccuracy.map((t) => {
    const barColor = t.accuracy >= 80 ? "#22c55e" : t.accuracy >= 60 ? "#eab308" : "#ef4444"
    return `<tr>
      <td>${escapeHtml(t.topic)}</td>
      <td>${t.correct}/${t.total}</td>
      <td>${t.accuracy}%</td>
      <td><div class="bar-bg"><div class="bar-fill" style="width:${t.accuracy}%;background:${barColor}"></div></div></td>
    </tr>`
  }).join("\n")

  const achievementBadges = unlockedAchievements.map((a) =>
    `<div class="badge">${a.icon} ${escapeHtml(a.name)}</div>`
  ).join("\n")

  const now = new Date()

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>COMP1016 Progress Report</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: "Inter", "Segoe UI", system-ui, -apple-system, sans-serif;
      color: #1a1a1a;
      background: #fff;
      line-height: 1.6;
      padding: 2rem;
    }
    @media print {
      body { padding: 0; }
      .no-print { display: none !important; }
      @page { margin: 1.5cm; }
    }
    .header {
      text-align: center;
      margin-bottom: 2.5rem;
      padding-bottom: 1.5rem;
      border-bottom: 2px solid #e5e7eb;
    }
    .header h1 {
      font-size: 1.75rem;
      font-weight: 700;
      letter-spacing: -0.025em;
      margin-bottom: 0.25rem;
    }
    .header .subtitle {
      font-size: 0.875rem;
      color: #6b7280;
    }
    .header .date {
      font-size: 0.75rem;
      color: #9ca3af;
      margin-top: 0.5rem;
    }
    .section {
      margin-bottom: 2rem;
    }
    .section-title {
      font-size: 0.7rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      color: #6b7280;
      margin-bottom: 1rem;
      padding-bottom: 0.5rem;
      border-bottom: 1px solid #e5e7eb;
    }
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 1.5rem;
      margin-bottom: 2rem;
    }
    .stat-card {
      text-align: center;
    }
    .stat-value {
      font-size: 1.75rem;
      font-weight: 700;
      letter-spacing: -0.025em;
    }
    .stat-label {
      font-size: 0.65rem;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      color: #6b7280;
      margin-top: 0.25rem;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.8125rem;
    }
    th {
      text-align: left;
      font-size: 0.65rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #6b7280;
      padding: 0.5rem 0.75rem;
      border-bottom: 1px solid #e5e7eb;
    }
    td {
      padding: 0.5rem 0.75rem;
      border-bottom: 1px solid #f3f4f6;
    }
    .status-badge {
      display: inline-block;
      padding: 0.125rem 0.5rem;
      border-radius: 9999px;
      font-size: 0.65rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    .status-completed { background: #dcfce7; color: #166534; }
    .status-progress { background: #fef9c3; color: #854d0e; }
    .status-not-started { background: #f3f4f6; color: #6b7280; }
    .bar-bg {
      width: 100%;
      height: 6px;
      background: #f3f4f6;
      border-radius: 3px;
      overflow: hidden;
    }
    .bar-fill {
      height: 100%;
      border-radius: 3px;
    }
    .badges {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }
    .badge {
      display: inline-flex;
      align-items: center;
      gap: 0.375rem;
      padding: 0.375rem 0.75rem;
      background: #f9fafb;
      border: 1px solid #e5e7eb;
      border-radius: 9999px;
      font-size: 0.8125rem;
      font-weight: 500;
    }
    .print-btn {
      position: fixed;
      top: 1.5rem;
      right: 1.5rem;
      padding: 0.625rem 1.25rem;
      background: #000;
      color: #fff;
      border: none;
      border-radius: 0.375rem;
      font-size: 0.8125rem;
      font-weight: 600;
      cursor: pointer;
      z-index: 100;
    }
    .print-btn:hover { background: #333; }
  </style>
</head>
<body>
  <button class="print-btn no-print" onclick="window.print()">Print / Save as PDF</button>

  <div class="header">
    <h1>COMP1016 Progress Report</h1>
    <div class="subtitle">${escapeHtml(user?.name ?? "Student")} &mdash; ${escapeHtml(user?.email ?? "")}</div>
    <div class="date">Generated ${formatDate(now)}</div>
  </div>

  <div class="section">
    <div class="section-title">Overall Statistics</div>
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-value">${(profile?.totalXp ?? 0).toLocaleString()}</div>
        <div class="stat-label">Total XP</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">${completedLessons} / ${totalLessons}</div>
        <div class="stat-label">Lessons Completed</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">${overallAccuracy}%</div>
        <div class="stat-label">Exercise Accuracy</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">${profile?.currentStreak ?? 0}</div>
        <div class="stat-label">Current Streak</div>
      </div>
    </div>
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-value">${totalExercises}</div>
        <div class="stat-label">Total Exercises</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">${formatMs(totalTimeSpentMs)}</div>
        <div class="stat-label">Study Time</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">${profile?.longestStreak ?? 0}</div>
        <div class="stat-label">Longest Streak</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">${unlockedAchievements.length} / ${ACHIEVEMENTS.length}</div>
        <div class="stat-label">Achievements</div>
      </div>
    </div>
  </div>

  <div class="section">
    <div class="section-title">Lesson Progress</div>
    <table>
      <thead>
        <tr>
          <th>#</th>
          <th>Lesson</th>
          <th>Status</th>
          <th>Mastery</th>
          <th>Time Spent</th>
        </tr>
      </thead>
      <tbody>
        ${lessonRows}
      </tbody>
    </table>
  </div>

  ${topicAccuracy.length > 0 ? `
  <div class="section">
    <div class="section-title">Topic Accuracy</div>
    <table>
      <thead>
        <tr>
          <th>Topic</th>
          <th>Correct / Total</th>
          <th>Accuracy</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        ${topicRows}
      </tbody>
    </table>
  </div>
  ` : ""}

  ${unlockedAchievements.length > 0 ? `
  <div class="section">
    <div class="section-title">Achievements Unlocked</div>
    <div class="badges">
      ${achievementBadges}
    </div>
  </div>
  ` : ""}
</body>
</html>`

  return new NextResponse(html, {
    status: 200,
    headers: { "Content-Type": "text/html; charset=utf-8" },
  })
  } catch (error) {
    console.error("PDF report API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
