"use client"

import { useState, useEffect, useCallback } from "react"
import type { Board, CreateBoardPayload } from "@/types"

interface UseBoardsReturn {
  boards: Board[]
  isLoading: boolean
  error: string | null
  createBoard: (data: CreateBoardPayload) => Promise<Board>
  deleteBoard: (id: string) => Promise<void>
  refresh: () => void
}

export function useBoards(): UseBoardsReturn {
  const [boards, setBoards] = useState<Board[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [tick, setTick] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    async function fetchBoards() {
      try {
        setIsLoading(true)
        const res = await fetch("/api/boards", { signal: controller.signal })
        if (!res.ok) throw new Error("Failed to fetch boards")
        const data: Board[] = await res.json()
        setBoards(data)
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setError(err instanceof Error ? err.message : "Unknown error")
        }
      } finally {
        setIsLoading(false)
      }
    }

    fetchBoards()
    return () => controller.abort()
  }, [tick])

  const refresh = useCallback(() => setTick((t) => t + 1), [])

  const createBoard = useCallback(async (data: CreateBoardPayload): Promise<Board> => {
    const res = await fetch("/api/boards", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    })
    if (!res.ok) throw new Error("Failed to create board")
    const newBoard: Board = await res.json()
    setBoards((prev) => [...prev, newBoard])
    return newBoard
  }, [])

  const deleteBoard = useCallback(async (id: string): Promise<void> => {
    // Optimistic update
    setBoards((prev) => prev.filter((b) => b.id !== id))
    const res = await fetch(`/api/boards/${id}`, { method: "DELETE" })
    if (!res.ok) {
      setTick((t) => t + 1) // rollback by re-fetching
      throw new Error("Failed to delete board")
    }
  }, [])

  return { boards, isLoading, error, createBoard, deleteBoard, refresh }
}
