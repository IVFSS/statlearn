export async function sendHeartbeat(
  activityType: "lecture" | "quiz",
  extra?: { hintsUsed?: number }
) {
  try {
    const res = await fetch("/api/gamification/heartbeat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ activityType, ...extra }),
    })
    if (!res.ok) return null
    return res.json()
  } catch {
    return null
  }
}
