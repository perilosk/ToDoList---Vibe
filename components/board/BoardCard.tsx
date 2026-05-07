"use client"

import Link from "next/link"
import { cn } from "@/lib/utils"
import type { Board } from "@/types"

interface BoardCardProps {
  board: Board
  onDelete: (id: string) => Promise<void>
}

export function BoardCard({ board, onDelete }: BoardCardProps) {
  async function handleDelete(e: React.MouseEvent) {
    e.preventDefault()
    e.stopPropagation()
    if (!confirm(`Delete board "${board.title}"? This will also delete all columns and tasks.`)) return
    await onDelete(board.id)
  }

  return (
    <Link
      href={`/board/${board.id}`}
      className={cn(
        "group relative flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-slate-800/60 p-6",
        "hover:border-white/20 hover:bg-slate-800 hover:shadow-xl hover:shadow-black/30 hover:-translate-y-1",
        "transition-all duration-200 backdrop-blur-sm overflow-hidden"
      )}
    >
      {/* Accent gradient blob */}
      <div
        className="absolute inset-0 opacity-10 group-hover:opacity-20 transition-opacity duration-300"
        style={{
          background: `radial-gradient(circle at top left, ${board.color} 0%, transparent 60%)`,
        }}
      />

      {/* Color dot + title */}
      <div className="relative flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className="h-3 w-3 rounded-full shrink-0 ring-2 ring-offset-2 ring-offset-slate-800 shadow-lg"
            style={{ backgroundColor: board.color }}
          />
          <h3 className="text-base font-semibold text-white leading-tight">{board.title}</h3>
        </div>
        <button
          onClick={handleDelete}
          className="opacity-0 group-hover:opacity-100 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-red-500/20 hover:text-red-400 transition-all duration-150"
          aria-label={`Delete board ${board.title}`}
        >
          <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>

      {/* Stats */}
      <div className="relative mt-6 flex items-center gap-3">
        <span className="flex items-center gap-1.5 text-xs text-slate-500">
          <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7" />
          </svg>
          {board.columnIds.length} columns
        </span>
        <span className="text-slate-700">·</span>
        <span className="flex items-center gap-1.5 text-xs text-slate-500">
          <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          {board.memberIds.length} members
        </span>
      </div>

      {/* Arrow indicator */}
      <div className="absolute bottom-5 right-5 opacity-0 group-hover:opacity-100 transition-all duration-200 translate-x-1 group-hover:translate-x-0">
        <svg className="h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
        </svg>
      </div>
    </Link>
  )
}
