"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState } from "react"
import { cn } from "@/lib/utils"
import { CreateBoardModal } from "@/components/board/CreateBoardModal"
import { useBoards } from "@/hooks/useBoards"

export function Sidebar() {
  const pathname = usePathname()
  const { boards, createBoard } = useBoards()
  const [isCreating, setIsCreating] = useState(false)

  return (
    <>
      <aside className="flex h-full w-60 shrink-0 flex-col border-r border-white/[0.07] bg-slate-950/80 backdrop-blur-xl">
        {/* Logo */}
        <div className="flex items-center gap-2.5 border-b border-white/[0.07] px-5 py-4">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 shadow-lg shadow-indigo-500/30">
            <svg className="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7" />
            </svg>
          </div>
          <span className="text-sm font-bold tracking-tight text-white">KanbanFlow</span>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {/* Home link */}
          <Link
            href="/"
            className={cn(
              "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150",
              pathname === "/"
                ? "bg-indigo-600/20 text-indigo-300"
                : "text-slate-400 hover:bg-white/5 hover:text-white"
            )}
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
            Home
          </Link>

          {/* Boards section */}
          <div className="pt-4">
            <div className="mb-1.5 flex items-center justify-between px-3">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-600">
                Boards
              </p>
              <button
                onClick={() => setIsCreating(true)}
                className="flex h-5 w-5 items-center justify-center rounded text-slate-600 hover:bg-white/10 hover:text-slate-300 transition-colors"
                aria-label="Create new board"
              >
                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              </button>
            </div>

            <div className="space-y-0.5">
              {boards.map((board) => {
                const isActive = pathname === `/board/${board.id}`
                return (
                  <Link
                    key={board.id}
                    href={`/board/${board.id}`}
                    className={cn(
                      "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors duration-150 min-w-0",
                      isActive
                        ? "bg-white/10 text-white font-medium"
                        : "text-slate-400 hover:bg-white/5 hover:text-white"
                    )}
                  >
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: board.color }}
                    />
                    <span className="truncate">{board.title}</span>
                  </Link>
                )
              })}

              {boards.length === 0 && (
                <p className="px-3 py-2 text-xs text-slate-600">No boards yet</p>
              )}
            </div>
          </div>
        </nav>

        {/* Footer */}
        <div className="border-t border-white/[0.07] px-4 py-3">
          <p className="text-[10px] text-slate-700">KanbanFlow v0.1.0</p>
        </div>
      </aside>

      <CreateBoardModal
        isOpen={isCreating}
        onClose={() => setIsCreating(false)}
        onCreate={createBoard}
      />
    </>
  )
}
