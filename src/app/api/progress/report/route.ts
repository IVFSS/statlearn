import { NextResponse } from "next/server"
import { auth } from "@/lib/auth/auth"
import { getReportData } from "@/lib/progress/report-data"

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const data = await getReportData(session.user.id)
    return NextResponse.json(data)
  } catch (error) {
    console.error("Report API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
