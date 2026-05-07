"use client"

import { useState } from "react"
import { Modal } from "@/components/ui/Modal"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { BOARD_COLORS } from "@/lib/constants"
import { cn } from "@/lib/utils"
import type { CreateBoardPayload } from "@/types"

interface CreateBoardModalProps {
  isOpen: boolean
  onClose: () => void
  onCreate: (data: CreateBoardPayload) => Promise<unknown>
}

export function CreateBoardModal({ isOpen, onClose, onCreate }: CreateBoardModalProps) {
  const [title, setTitle] = useState("")
  const [color, setColor] = useState<string>(BOARD_COLORS[0])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function handleClose() {
    setTitle("")
    setColor(BOARD_COLORS[0])
    setError(null)
    onClose()
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) {
      setError("Board name is required")
      return
    }
    try {
      setIsSubmitting(true)
      setError(null)
      await onCreate({ title: title.trim(), color })
      handleClose()
    } catch {
      setError("Failed to create board. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Create New Board" size="sm">
      <form id="create-board-form" onSubmit={handleSubmit} className="space-y-5">
        <Input
          id="board-name"
          label="Board Name"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Product Roadmap"
          autoFocus
          error={error ?? undefined}
        />

        <div>
          <p className="mb-3 text-xs font-medium uppercase tracking-wider text-slate-400">Board Color</p>
          <div className="flex flex-wrap gap-3">
            {BOARD_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                className={cn(
                  "h-8 w-8 rounded-full transition-all duration-150",
                  color === c
                    ? "ring-2 ring-white ring-offset-2 ring-offset-slate-900 scale-110 shadow-lg"
                    : "hover:scale-105 opacity-70 hover:opacity-100"
                )}
                style={{ backgroundColor: c }}
                aria-label={`Select color ${c}`}
              />
            ))}
          </div>
        </div>

        {/* Preview */}
        <div
          className="flex items-center gap-3 rounded-xl border border-white/10 p-4"
          style={{ borderLeftColor: color, borderLeftWidth: 3 }}
        >
          <div className="h-3 w-3 rounded-full shrink-0" style={{ backgroundColor: color }} />
          <span className="text-sm font-medium text-white truncate">
            {title || "Board Preview"}
          </span>
        </div>

        <div className="flex justify-end gap-3 pt-1">
          <Button type="button" variant="ghost" onClick={handleClose}>Cancel</Button>
          <Button type="submit" isLoading={isSubmitting}>Create Board</Button>
        </div>
      </form>
    </Modal>
  )
}
