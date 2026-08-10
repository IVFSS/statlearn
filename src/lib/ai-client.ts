import OpenAI from "openai"

const MODEL_MAP: Record<string, string> = {
  openai: "gpt-4o-mini",
  nvidia: "meta/llama-3.1-8b-instruct",
}

let cachedClient: OpenAI | null = null

export function getClient(): OpenAI {
  if (cachedClient) return cachedClient

  const nvidiaKey = process.env.NVIDIA_API_KEY
  const openaiKey = process.env.OPENAI_API_KEY

  if (nvidiaKey) {
    cachedClient = new OpenAI({
      apiKey: nvidiaKey,
      baseURL: "https://integrate.api.nvidia.com/v1",
    })
  } else if (openaiKey) {
    cachedClient = new OpenAI({ apiKey: openaiKey })
  } else {
    throw new Error("No API key configured")
  }

  return cachedClient
}

export function getModel(): string {
  const nvidiaKey = process.env.NVIDIA_API_KEY
  const openaiKey = process.env.OPENAI_API_KEY

  if (nvidiaKey) return MODEL_MAP.nvidia
  if (openaiKey) return MODEL_MAP.openai
  return MODEL_MAP.openai
}
