"use client"

import dynamic from "next/dynamic"

const ChatWidget = dynamic(
  () => import("@/components/ai/chat-widget").then((m) => ({ default: m.ChatWidget })),
  { ssr: false }
)

export { ChatWidget }
