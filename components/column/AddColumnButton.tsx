"use client"

import { useState } from "react"
import { Modal } from "@/components/ui/Modal"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { BOARD_COLORS } from "@/lib/constants"
import { cn } from "@/lib/utils"

interface AddColumnButtonProps {
  boardId: string
  onAdd: (data: { title: string; boardId: string; color?: string }) => Promise<unknown>
}

export function AddColumnButton({ boardId, onAdd }: AddColumnButtonProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [title, setTitle] = useState("")
  const [color, setColor] = useState("#94a3b8")
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) return
    try {
      setIsSubmitting(true)
      await onAdd({ title: title.trim(), boardId, color })
      setTitle("")
      setColor("#94a3b8")
      setIsOpen(false)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className={cn(
          "flex w-72 shrink-0 items-center gap-2 rounded-2xl border border-dashed border-white/20",
          "px-5 py-4 text-sm text-slate-500 hover:border-white/40 hover:text-slate-300",
          "transition-all duration-200 hover:bg-white/5 self-start"
        )}
        aria-label="Add new column"
      >
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
        Add Column
      </button>

      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Add Column" size="sm">
        <form id="add-column-form" onSubmit={handleSubmit} className="space-y-4">
          <Input
            id="column-title"
            label="Column Name"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. In Review"
            autoFocus
          />

          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-slate-400">Color</p>
            <div className="flex flex-wrap gap-2">
              {BOARD_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={cn(
                    "h-7 w-7 rounded-full transition-all duration-150",
                    color === c && "ring-2 ring-white ring-offset-2 ring-offset-slate-900 scale-110"
                  )}
                  style={{ backgroundColor: c }}
                  aria-label={`Select color ${c}`}
                />
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-1">
            <Button type="button" variant="ghost" onClick={() => setIsOpen(false)}>Cancel</Button>
            <Button type="submit" isLoading={isSubmitting}>Add Column</Button>
          </div>
        </form>
      </Modal>
    </>
  )
}
