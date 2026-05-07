"use client"

import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { cn, formatDate, isOverdue } from "@/lib/utils"
import { TaskBadge } from "@/components/task/TaskBadge"
import { AvatarGroup } from "@/components/ui/Avatar"
import type { Task, User } from "@/types"

interface TaskCardProps {
  task: Task
  users: User[]
  onOpen: (task: Task) => void
}

export function TaskCard({ task, users, onOpen }: TaskCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  const assignees = task.assigneeIds
    .map((id) => users.find((u) => u.id === id))
    .filter(Boolean) as User[]

  const completedChecklist = task.checklistItems.filter((i) => i.isCompleted).length
  const totalChecklist = task.checklistItems.length
  const checklistProgress = totalChecklist > 0 ? (completedChecklist / totalChecklist) * 100 : 0

  const overdue = isOverdue(task.dueDate)

  function handleCardClick() {
    onOpen(task)
  }

  if (!task) return null

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "group relative flex flex-col gap-3 rounded-xl border border-white/[0.07] bg-slate-800/80 p-4",
        "cursor-pointer select-none backdrop-blur-sm",
        "transition-all duration-200 hover:border-white/20 hover:bg-slate-800 hover:shadow-lg hover:shadow-black/30 hover:-translate-y-0.5",
        isDragging && "opacity-50 ring-2 ring-indigo-400 shadow-2xl shadow-indigo-500/20 scale-105 z-50"
      )}
      onClick={handleCardClick}
      {...attributes}
      {...listeners}
    >
      {/* Labels */}
      {task.labels.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {task.labels.map((label) => (
            <span
              key={label}
              className="rounded-full bg-indigo-500/15 px-2 py-0.5 text-[10px] font-medium text-indigo-300 border border-indigo-500/20"
            >
              {label}
            </span>
          ))}
        </div>
      )}

      {/* Title */}
      <p className="text-sm font-medium leading-snug text-white group-hover:text-indigo-200 transition-colors duration-150">
        {task.title}
      </p>

      {/* Checklist progress bar */}
      {totalChecklist > 0 && (
        <div className="flex items-center gap-2">
          <div className="h-1.5 flex-1 rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-indigo-500 transition-all duration-500"
              style={{ width: `${checklistProgress}%` }}
            />
          </div>
          <span className="text-[10px] text-slate-400 font-medium tabular-nums">
            {completedChecklist}/{totalChecklist}
          </span>
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between gap-2">
        <TaskBadge priority={task.priority} />

        <div className="flex items-center gap-2">
          {/* Due date */}
          {task.dueDate && (
            <span
              className={cn(
                "flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-medium",
                overdue
                  ? "bg-red-500/15 text-red-400"
                  : "bg-white/5 text-slate-400"
              )}
            >
              <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              {formatDate(task.dueDate)}
            </span>
          )}

          {/* Comments count */}
          {task.comments.length > 0 && (
            <span className="flex items-center gap-1 text-[10px] text-slate-500">
              <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              {task.comments.length}
            </span>
          )}

          {/* Assignees */}
          {assignees.length > 0 && <AvatarGroup users={assignees} max={2} size="sm" />}
        </div>
      </div>
    </div>
  )
}
