"use client"

import { useState } from "react"
import { Modal } from "@/components/ui/Modal"
import { Button } from "@/components/ui/Button"
import { Input, Textarea } from "@/components/ui/Input"
import { PRIORITIES } from "@/lib/constants"
import type { CreateTaskPayload, Priority } from "@/types"

interface CreateTaskFormProps {
  isOpen: boolean
  onClose: () => void
  boardId: string
  columnId: string
  onSubmit: (data: CreateTaskPayload) => Promise<unknown>
}

export function CreateTaskForm({ isOpen, onClose, boardId, columnId, onSubmit }: CreateTaskFormProps) {
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [priority, setPriority] = useState<Priority>("medium")
  const [dueDate, setDueDate] = useState("")
  const [labels, setLabels] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function handleClose() {
    setTitle("")
    setDescription("")
    setPriority("medium")
    setDueDate("")
    setLabels("")
    setError(null)
    onClose()
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) {
      setError("Title is required")
      return
    }

    try {
      setIsSubmitting(true)
      setError(null)
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        boardId,
        columnId,
        order: 0,
        priority,
        labels: labels
          .split(",")
          .map((l) => l.trim().toLowerCase().replace(/\s+/g, "-"))
          .filter(Boolean),
        assigneeIds: [],
        dueDate: dueDate ? new Date(dueDate).toISOString() : null,
      })
      handleClose()
    } catch {
      setError("Failed to create task. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Create New Task" size="md">
      <form id="create-task-form" onSubmit={handleSubmit} className="space-y-4">
        <Input
          id="task-title"
          label="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="What needs to be done?"
          autoFocus
          error={error ?? undefined}
        />

        <Textarea
          id="task-description"
          label="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Add more details..."
          rows={3}
        />

        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="task-priority" className="text-xs font-medium text-slate-400 uppercase tracking-wider">
              Priority
            </label>
            <select
              id="task-priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value as Priority)}
              className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
            >
              {PRIORITIES.map((p) => (
                <option key={p} value={p} className="bg-slate-800">
                  {p.charAt(0).toUpperCase() + p.slice(1)}
                </option>
              ))}
            </select>
          </div>

          <Input
            id="task-due-date"
            label="Due Date"
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
          />
        </div>

        <Input
          id="task-labels"
          label="Labels (comma-separated)"
          value={labels}
          onChange={(e) => setLabels(e.target.value)}
          placeholder="frontend, bug-fix, design"
        />

        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="ghost" onClick={handleClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            Create Task
          </Button>
        </div>
      </form>
    </Modal>
  )
}
