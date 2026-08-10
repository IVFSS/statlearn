import { cn } from "@/lib/utils"

const variants = {
  info: {
    border: "border-l-blue-500",
    bg: "bg-blue-500/5",
    label: "Info",
  },
  warning: {
    border: "border-l-yellow-500",
    bg: "bg-yellow-500/5",
    label: "Warning",
  },
  tip: {
    border: "border-l-green-500",
    bg: "bg-green-500/5",
    label: "Tip",
  },
  remember: {
    border: "border-l-purple-500",
    bg: "bg-purple-500/5",
    label: "Remember",
  },
  theorem: {
    border: "border-l-foreground",
    bg: "bg-foreground/5",
    label: "Theorem",
  },
} as const

interface Props {
  variant: keyof typeof variants
  title?: string
  content: string
  className?: string
}

export function CalloutBox({ variant, title, content, className }: Props) {
  const style = variants[variant] ?? variants.info

  return (
    <div
      className={cn(
        "my-6 border-l-2 px-5 py-4",
        style.border,
        style.bg,
        className
      )}
    >
      <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
        {title ?? style.label}
      </p>
      <p className="mt-2 text-sm leading-relaxed text-foreground/80">{content}</p>
    </div>
  )
}
