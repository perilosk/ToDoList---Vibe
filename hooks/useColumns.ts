"use client"

import { useState, useEffect, useCallback } from "react"
import type { Column } from "@/types"

interface UseColumnsReturn {
  columns: Column[]
  isLoading: boolean
  error: string | null
  createColumn: (data: { title: string; boardId: string; color?: string }) => Promise<Column>
  deleteColumn: (id: string) => Promise<void>
}

export function useColumns(boardId: string): UseColumnsReturn {
  const [columns, setColumns] = useState<Column[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    async function fetchColumns() {
      try {
        setIsLoading(true)
        const res = await fetch(`/api/columns?boardId=${boardId}`, { signal: controller.signal })
        if (!res.ok) throw new Error("Failed to fetch columns")
        const data: Column[] = await res.json()
        setColumns(data)
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setError(err instanceof Error ? err.message : "Unknown error")
        }
      } finally {
        setIsLoading(false)
      }
    }

    fetchColumns()
    return () => controller.abort()
  }, [boardId])

  const createColumn = useCallback(
    async (data: { title: string; boardId: string; color?: string }): Promise<Column> => {
      const res = await fetch("/api/columns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })
      if (!res.ok) throw new Error("Failed to create column")
      const newColumn: Column = await res.json()
      setColumns((prev) => [...prev, newColumn])
      return newColumn
    },
    []
  )

  const deleteColumn = useCallback(async (id: string): Promise<void> => {
    setColumns((prev) => prev.filter((c) => c.id !== id))
    const res = await fetch(`/api/columns/${id}`, { method: "DELETE" })
    if (!res.ok) throw new Error("Failed to delete column")
  }, [])

  return { columns, isLoading, error, createColumn, deleteColumn }
}
