"use client"

import { useState } from "react"
import { Header } from "@/components/layout/Header"
import { BoardCard } from "@/components/board/BoardCard"
import { CreateBoardModal } from "@/components/board/CreateBoardModal"
import { Button } from "@/components/ui/Button"
import { useBoards } from "@/hooks/useBoards"

export default function Home() {
  const { boards, isLoading, deleteBoard, createBoard } = useBoards()
  const [isCreating, setIsCreating] = useState(false)

  return (
    <>
      <Header />
      
      <div className="flex-1 overflow-y-auto p-6 md:p-8 lg:p-10">
        <div className="mx-auto max-w-6xl space-y-8">
          {/* Page Hero */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-white mb-2">Welcome back!</h1>
              <p className="text-slate-400 max-w-xl">
                Here are your workspaces. Select a board to jump back into your tasks, or create a new one to start a fresh project.
              </p>
            </div>
            <Button onClick={() => setIsCreating(true)} className="shrink-0 gap-2">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              New Board
            </Button>
          </div>

          {/* Boards Grid */}
          {isLoading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-40 rounded-2xl bg-white/5 animate-pulse" />
              ))}
            </div>
          ) : boards.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {boards.map((board) => (
                <BoardCard key={board.id} board={board} onDelete={deleteBoard} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-white/10 bg-slate-900/30 py-20 px-6 text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-400 ring-1 ring-inset ring-indigo-500/20">
                <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              </div>
              <h2 className="text-xl font-semibold text-white mb-2">No boards yet</h2>
              <p className="text-slate-400 max-w-sm mx-auto mb-6">
                Create your first board to start organizing your tasks, bugs, and features.
              </p>
              <Button onClick={() => setIsCreating(true)}>
                Create First Board
              </Button>
            </div>
          )}
        </div>
      </div>

      <CreateBoardModal
        isOpen={isCreating}
        onClose={() => setIsCreating(false)}
        onCreate={createBoard}
      />
    </>
  )
}
