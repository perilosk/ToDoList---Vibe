"use client"

import { cn, getInitials } from "@/lib/utils"
import type { User } from "@/types"

interface AvatarProps {
  user: User
  size?: "sm" | "md" | "lg"
  className?: string
}

export function Avatar({ user, size = "md", className }: AvatarProps) {
  const sizes = {
    sm: "w-6 h-6 text-xs",
    md: "w-8 h-8 text-sm",
    lg: "w-10 h-10 text-base",
  }

  return (
    <div
      className={cn(
        "relative flex items-center justify-center rounded-full font-semibold text-white ring-2 ring-slate-900 select-none",
        sizes[size],
        className
      )}
      style={{ backgroundColor: user.avatarColor }}
      title={user.name}
    >
      {getInitials(user.name)}
    </div>
  )
}

interface AvatarGroupProps {
  users: User[]
  max?: number
  size?: "sm" | "md" | "lg"
}

export function AvatarGroup({ users, max = 3, size = "sm" }: AvatarGroupProps) {
  const visible = users.slice(0, max)
  const overflow = users.length - max

  return (
    <div className="flex items-center -space-x-1.5">
      {visible.map((user) => (
        <Avatar key={user.id} user={user} size={size} />
      ))}
      {overflow > 0 && (
        <div
          className={cn(
            "flex items-center justify-center rounded-full bg-slate-700 text-slate-300 ring-2 ring-slate-900 font-medium",
            size === "sm" && "w-6 h-6 text-xs",
            size === "md" && "w-8 h-8 text-sm",
            size === "lg" && "w-10 h-10 text-base"
          )}
        >
          +{overflow}
        </div>
      )}
    </div>
  )
}
