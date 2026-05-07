"use client"

import { cn } from "@/lib/utils"
import { PRIORITY_COLORS, PRIORITY_LABELS } from "@/lib/constants"
import { Badge } from "@/components/ui/Badge"
import type { Priority } from "@/types"

interface TaskBadgeProps {
  priority: Priority
  className?: string
}

export function TaskBadge({ priority, className }: TaskBadgeProps) {
  const colors = PRIORITY_COLORS[priority.toLowerCase() as Priority] ?? PRIORITY_COLORS.medium
  const label = PRIORITY_LABELS[priority.toLowerCase() as Priority] ?? priority

  const icons: Record<Priority, string> = {
    low: "↓",
    medium: "→",
    high: "↑",
    urgent: "⚡",
  }

  return (
    <Badge
      variant="outline"
      className={cn(
        colors.bg,
        colors.text,
        colors.border,
        "gap-1 font-semibold",
        className
      )}
    >
      <span>{icons[priority.toLowerCase() as Priority]}</span>
      {label}
    </Badge>
  )
}
