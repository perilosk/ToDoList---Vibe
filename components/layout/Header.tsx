"use client"

import type { ReactNode } from "react"
import type { Board } from "@/types"

interface HeaderProps {
  board?: Board
  children?: ReactNode
}

export function Header({ board, children }: HeaderProps) {
  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-white/[0.07] bg-slate-950/60 px-6 backdrop-blur-xl">
      <div className="flex items-center gap-3 min-w-0">
        {board && (
          <>
            <div
              className="h-3 w-3 shrink-0 rounded-full shadow-lg"
              style={{ backgroundColor: board.color, boxShadow: `0 0 8px ${board.color}60` }}
            />
            <h1 className="text-sm font-semibold text-white truncate">{board.title}</h1>
            <span className="text-slate-700">/</span>
            <span className="text-sm text-slate-500">Board</span>
          </>
        )}
        {!board && (
          <h1 className="text-sm font-semibold text-white">All Boards</h1>
        )}
      </div>

      <div className="flex items-center gap-2">
        {children}
      </div>
    </header>
  )
}
