import type { Priority } from "@/types"

export const PRIORITY_COLORS: Record<Priority, { bg: string; text: string; border: string }> = {
  low:    { bg: "bg-slate-100",  text: "text-slate-600",  border: "border-slate-300"  },
  medium: { bg: "bg-blue-100",   text: "text-blue-600",   border: "border-blue-300"   },
  high:   { bg: "bg-amber-100",  text: "text-amber-600",  border: "border-amber-300"  },
  urgent: { bg: "bg-red-100",    text: "text-red-600",    border: "border-red-300"    },
} as const

export const PRIORITY_LABELS: Record<Priority, string> = {
  low:    "Low",
  medium: "Medium",
  high:   "High",
  urgent: "Urgent",
} as const

export const COLUMN_DEFAULT_COLORS: Record<string, string> = {
  backlog:       "#94a3b8",
  todo:          "#60a5fa",
  "in-progress": "#f59e0b",
  done:          "#22c55e",
} as const

export const PRIORITIES: Priority[] = ["low", "medium", "high", "urgent"]

export const BOARD_COLORS = [
  "#6366f1", // indigo
  "#8b5cf6", // violet
  "#ec4899", // pink
  "#f43f5e", // rose
  "#f59e0b", // amber
  "#10b981", // emerald
  "#06b6d4", // cyan
  "#3b82f6", // blue
] as const
