"use client"

import { useState } from "react"
import { Modal } from "@/components/ui/Modal"
import { Button } from "@/components/ui/Button"
import { Input, Textarea } from "@/components/ui/Input"
import { TaskBadge } from "@/components/task/TaskBadge"
import { Avatar } from "@/components/ui/Avatar"
import { cn, formatDate, isOverdue } from "@/lib/utils"
import { PRIORITIES } from "@/lib/constants"
import type { Task, User, Priority, UpdateTaskPayload } from "@/types"

interface TaskDetailModalProps {
  task: Task | null
  isOpen: boolean
  onClose: () => void
  users: User[]
  onUpdate: (id: string, data: UpdateTaskPayload) => Promise<Task>
  onDelete: (id: string) => Promise<void>
}

export function TaskDetailModal({
  task,
  isOpen,
  onClose,
  users,
  onUpdate,
  onDelete,
}: TaskDetailModalProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editTitle, setEditTitle] = useState("")
  const [editDescription, setEditDescription] = useState("")
  const [editPriority, setEditPriority] = useState<Priority>("medium")
  const [editDueDate, setEditDueDate] = useState("")
  const [isSaving, setIsSaving] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [newComment, setNewComment] = useState("")

  function handleStartEdit() {
    if (!task) return
    setEditTitle(task.title)
    setEditDescription(task.description)
    setEditPriority(task.priority)
    setEditDueDate(task.dueDate ? task.dueDate.split("T")[0] : "")
    setIsEditing(true)
  }

  async function handleSaveEdit() {
    if (!task) return
    try {
      setIsSaving(true)
      await onUpdate(task.id, {
        title: editTitle,
        description: editDescription,
        priority: editPriority,
        dueDate: editDueDate ? new Date(editDueDate).toISOString() : null,
      })
      setIsEditing(false)
    } finally {
      setIsSaving(false)
    }
  }

  async function handleToggleChecklist(itemId: string) {
    if (!task) return
    const updated = task.checklistItems.map((item) =>
      item.id === itemId ? { ...item, isCompleted: !item.isCompleted } : item
    )
    await onUpdate(task.id, { checklistItems: updated })
  }

  async function handleDelete() {
    if (!task) return
    try {
      setIsDeleting(true)
      await onDelete(task.id)
      onClose()
    } finally {
      setIsDeleting(false)
    }
  }

  async function handleAddComment() {
    if (!task || !newComment.trim()) return
    const comment = {
      id: `cm-${Date.now()}`,
      taskId: task.id,
      userId: "user-001",
      text: newComment.trim(),
      createdAt: new Date().toISOString(),
    }
    await onUpdate(task.id, { comments: [...task.comments, comment] })
    setNewComment("")
  }

  if (!task) return null

  const assignees = task.assigneeIds.map((id) => users.find((u) => u.id === id)).filter(Boolean) as User[]
  const overdue = isOverdue(task.dueDate)
  const completedChecklist = task.checklistItems.filter((i) => i.isCompleted).length

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="xl" className="max-h-[90vh] overflow-y-auto">
      {/* Close button without title header - custom layout */}
      <div className="-m-6">
        {/* Top bar */}
        <div className="flex items-start justify-between gap-4 border-b border-white/10 px-6 py-4">
          <div className="flex-1 min-w-0">
            {isEditing ? (
              <Input
                id="edit-task-title"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="text-lg font-semibold"
                placeholder="Task title"
              />
            ) : (
              <h2 className="text-lg font-semibold text-white leading-snug">{task.title}</h2>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {isEditing ? (
              <>
                <Button size="sm" variant="ghost" onClick={() => setIsEditing(false)}>Cancel</Button>
                <Button size="sm" onClick={handleSaveEdit} isLoading={isSaving}>Save</Button>
              </>
            ) : (
              <>
                <Button size="sm" variant="secondary" onClick={handleStartEdit}>Edit</Button>
                <Button size="sm" variant="danger" onClick={handleDelete} isLoading={isDeleting}>Delete</Button>
              </>
            )}
            <button
              onClick={onClose}
              className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-white/10 hover:text-white transition-colors"
              aria-label="Close"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <div className="flex gap-0 divide-x divide-white/10">
          {/* Main content */}
          <div className="flex-1 min-w-0 space-y-6 p-6">
            {/* Description */}
            <div>
              <p className="mb-2 text-xs font-medium uppercase tracking-wider text-slate-500">Description</p>
              {isEditing ? (
                <Textarea
                  id="edit-task-description"
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  rows={4}
                  placeholder="Add a description..."
                />
              ) : (
                <p className="text-sm text-slate-300 leading-relaxed">
                  {task.description || <span className="text-slate-600 italic">No description</span>}
                </p>
              )}
            </div>

            {/* Checklist */}
            {task.checklistItems.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-3">
                  <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                    Checklist
                  </p>
                  <span className="text-xs text-slate-500 font-medium tabular-nums">
                    {completedChecklist}/{task.checklistItems.length}
                  </span>
                </div>
                {/* Progress bar */}
                <div className="mb-3 h-1.5 w-full rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-indigo-500 transition-all duration-500"
                    style={{ width: `${(completedChecklist / task.checklistItems.length) * 100}%` }}
                  />
                </div>
                <div className="space-y-2">
                  {task.checklistItems.map((item) => (
                    <label
                      key={item.id}
                      className="flex items-start gap-3 cursor-pointer group/check"
                    >
                      <input
                        type="checkbox"
                        checked={item.isCompleted}
                        onChange={() => handleToggleChecklist(item.id)}
                        className="mt-0.5 h-4 w-4 rounded border-white/20 bg-white/5 accent-indigo-500 cursor-pointer"
                      />
                      <span
                        className={cn(
                          "text-sm transition-colors",
                          item.isCompleted ? "text-slate-500 line-through" : "text-slate-300"
                        )}
                      >
                        {item.text}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* Comments */}
            <div>
              <p className="mb-3 text-xs font-medium uppercase tracking-wider text-slate-500">
                Comments {task.comments.length > 0 && `(${task.comments.length})`}
              </p>
              <div className="space-y-3 mb-3">
                {task.comments.map((comment) => {
                  const author = users.find((u) => u.id === comment.userId)
                  return (
                    <div key={comment.id} className="flex gap-3">
                      {author && (
                        <Avatar user={author} size="sm" className="mt-0.5 shrink-0" />
                      )}
                      <div className="flex-1 min-w-0 rounded-lg bg-white/5 border border-white/5 px-3 py-2">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-medium text-white">{author?.name ?? "Unknown"}</span>
                          <span className="text-[10px] text-slate-600">
                            {formatDate(comment.createdAt)}
                          </span>
                        </div>
                        <p className="text-sm text-slate-300">{comment.text}</p>
                      </div>
                    </div>
                  )
                })}
              </div>
              {/* Add comment */}
              <div className="flex gap-2">
                <input
                  type="text"
                  id="new-comment-input"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleAddComment()}
                  placeholder="Add a comment..."
                  className="flex-1 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                />
                <Button size="sm" onClick={handleAddComment} disabled={!newComment.trim()}>
                  Post
                </Button>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="w-52 shrink-0 space-y-5 p-6">
            {/* Priority */}
            <div>
              <p className="mb-2 text-xs font-medium uppercase tracking-wider text-slate-500">Priority</p>
              {isEditing ? (
                <select
                  id="edit-task-priority"
                  value={editPriority}
                  onChange={(e) => setEditPriority(e.target.value as Priority)}
                  className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                >
                  {PRIORITIES.map((p) => (
                    <option key={p} value={p} className="bg-slate-800">{p.charAt(0).toUpperCase() + p.slice(1)}</option>
                  ))}
                </select>
              ) : (
                <TaskBadge priority={task.priority} />
              )}
            </div>

            {/* Due date */}
            <div>
              <p className="mb-2 text-xs font-medium uppercase tracking-wider text-slate-500">Due Date</p>
              {isEditing ? (
                <input
                  type="date"
                  id="edit-task-duedate"
                  value={editDueDate}
                  onChange={(e) => setEditDueDate(e.target.value)}
                  className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                />
              ) : (
                <span className={cn("text-sm font-medium", overdue ? "text-red-400" : "text-slate-300")}>
                  {formatDate(task.dueDate)}
                </span>
              )}
            </div>

            {/* Labels */}
            {task.labels.length > 0 && (
              <div>
                <p className="mb-2 text-xs font-medium uppercase tracking-wider text-slate-500">Labels</p>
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
              </div>
            )}

            {/* Assignees */}
            {assignees.length > 0 && (
              <div>
                <p className="mb-2 text-xs font-medium uppercase tracking-wider text-slate-500">Assignees</p>
                <div className="space-y-2">
                  {assignees.map((user) => (
                    <div key={user.id} className="flex items-center gap-2">
                      <Avatar user={user} size="sm" />
                      <span className="text-sm text-slate-300 truncate">{user.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Created */}
            <div>
              <p className="mb-1 text-xs font-medium uppercase tracking-wider text-slate-500">Created</p>
              <p className="text-xs text-slate-500">{formatDate(task.createdAt)}</p>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  )
}
