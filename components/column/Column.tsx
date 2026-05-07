"use client"

import { useState } from "react"
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable"
import { useDroppable } from "@dnd-kit/core"
import { cn } from "@/lib/utils"
import { TaskCard } from "@/components/task/TaskCard"
import { CreateTaskForm } from "@/components/task/CreateTaskForm"
import { Button } from "@/components/ui/Button"
import type { Column as ColumnType, Task, User, CreateTaskPayload } from "@/types"

interface ColumnProps {
  column: ColumnType
  tasks: Task[]
  users: User[]
  onTaskOpen: (task: Task) => void
  onCreateTask: (data: CreateTaskPayload) => Promise<unknown>
  onDeleteColumn: (id: string) => Promise<void>
  isOver?: boolean
}

export function Column({
  column,
  tasks,
  users,
  onTaskOpen,
  onCreateTask,
  onDeleteColumn,
}: ColumnProps) {
  const [isCreating, setIsCreating] = useState(false)

  const { setNodeRef, isOver } = useDroppable({ id: column.id })

  const taskIds = tasks.map((t) => t.id)

  async function handleDeleteColumn() {
    if (!confirm(`Delete column "${column.title}" and all its tasks?`)) return
    await onDeleteColumn(column.id)
  }

  return (
    <div className="flex w-72 shrink-0 flex-col rounded-2xl border border-white/[0.07] bg-slate-900/60 backdrop-blur-sm">
      {/* Column header */}
      <div
        className="flex items-center justify-between gap-2 rounded-t-2xl border-b border-white/[0.07] px-4 py-3"
        style={{ borderTop: `3px solid ${column.color}` }}
      >
        <div className="flex items-center gap-2 min-w-0">
          <h3 className="text-sm font-semibold text-white truncate">{column.title}</h3>
          <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-white/10 px-1.5 text-[10px] font-bold text-slate-400">
            {tasks.length}
          </span>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={() => setIsCreating(true)}
            className="flex h-6 w-6 items-center justify-center rounded-md text-slate-500 hover:bg-white/10 hover:text-white transition-colors"
            title="Add task"
            aria-label={`Add task to ${column.title}`}
          >
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </button>
          <button
            onClick={handleDeleteColumn}
            className="flex h-6 w-6 items-center justify-center rounded-md text-slate-600 hover:bg-red-500/20 hover:text-red-400 transition-colors"
            title="Delete column"
            aria-label={`Delete column ${column.title}`}
          >
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>

      {/* Task list drop zone */}
      <div
        ref={setNodeRef}
        className={cn(
          "flex flex-1 flex-col gap-2.5 overflow-y-auto p-3 min-h-[120px] transition-colors duration-150",
          isOver && "bg-indigo-500/5 ring-1 ring-inset ring-indigo-500/30 rounded-b-2xl"
        )}
      >
        <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} users={users} onOpen={onTaskOpen} />
          ))}
        </SortableContext>

        {tasks.length === 0 && !isOver && (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <div className="mb-2 h-8 w-8 rounded-full bg-white/5 flex items-center justify-center">
              <svg className="h-4 w-4 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <p className="text-xs text-slate-600">Drop tasks here</p>
          </div>
        )}
      </div>

      {/* Add task button */}
      <div className="px-3 pb-3">
        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start text-slate-500 hover:text-slate-300 border border-dashed border-white/10 hover:border-white/20"
          onClick={() => setIsCreating(true)}
        >
          <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add task
        </Button>
      </div>

      <CreateTaskForm
        isOpen={isCreating}
        onClose={() => setIsCreating(false)}
        boardId={column.boardId}
        columnId={column.id}
        onSubmit={onCreateTask}
      />
    </div>
  )
}
