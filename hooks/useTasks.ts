"use client"

import { useState, useEffect, useCallback } from "react"
import type { Task, CreateTaskPayload, UpdateTaskPayload } from "@/types"

interface UseTasksReturn {
  tasks: Task[]
  isLoading: boolean
  error: string | null
  createTask: (data: CreateTaskPayload) => Promise<Task>
  updateTask: (id: string, data: UpdateTaskPayload) => Promise<Task>
  deleteTask: (id: string) => Promise<void>
  moveTask: (taskId: string, newColumnId: string, newOrder: number) => Promise<void>
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>
}

import type React from "react"

export function useTasks(boardId: string): UseTasksReturn {
  const [tasks, setTasks] = useState<Task[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    async function fetchTasks() {
      try {
        setIsLoading(true)
        const res = await fetch(`/api/tasks?boardId=${boardId}`, { signal: controller.signal })
        if (!res.ok) throw new Error("Failed to fetch tasks")
        const data: Task[] = await res.json()
        setTasks(data)
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setError(err instanceof Error ? err.message : "Unknown error")
        }
      } finally {
        setIsLoading(false)
      }
    }

    fetchTasks()
    return () => controller.abort()
  }, [boardId])

  const createTask = useCallback(async (data: CreateTaskPayload): Promise<Task> => {
    const res = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    })
    if (!res.ok) throw new Error("Failed to create task")
    const newTask: Task = await res.json()
    setTasks((prev) => [...prev, newTask])
    return newTask
  }, [])

  const updateTask = useCallback(async (id: string, data: UpdateTaskPayload): Promise<Task> => {
    // Optimistic update
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...data } : t)))
    const res = await fetch(`/api/tasks/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    })
    if (!res.ok) throw new Error("Failed to update task")
    const updated: Task = await res.json()
    setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)))
    return updated
  }, [])

  const deleteTask = useCallback(async (id: string): Promise<void> => {
    // Optimistic update
    setTasks((prev) => prev.filter((t) => t.id !== id))
    const res = await fetch(`/api/tasks/${id}`, { method: "DELETE" })
    if (!res.ok) throw new Error("Failed to delete task")
  }, [])

  const moveTask = useCallback(
    async (taskId: string, newColumnId: string, newOrder: number): Promise<void> => {
      setTasks((prev) => {
        const task = prev.find((t) => t.id === taskId)
        if (!task) return prev

        const oldColumnId = task.columnId

        // Remove task from old position, update columnId + order
        const withoutTask = prev.filter((t) => t.id !== taskId)

        // Re-index old column
        const oldColumnTasks = withoutTask
          .filter((t) => t.columnId === oldColumnId)
          .sort((a, b) => a.order - b.order)
          .map((t, i) => ({ ...t, order: i }))

        // Insert task into new column
        const newColumnTasks = withoutTask
          .filter((t) => t.columnId === newColumnId)
          .sort((a, b) => a.order - b.order)

        const movedTask = { ...task, columnId: newColumnId }
        newColumnTasks.splice(newOrder, 0, movedTask)
        const reindexedNew = newColumnTasks.map((t, i) => ({ ...t, order: i }))

        const otherTasks = withoutTask.filter(
          (t) => t.columnId !== oldColumnId && t.columnId !== newColumnId
        )

        return [...otherTasks, ...oldColumnTasks, ...reindexedNew]
      })

      // Persist the move
      await fetch(`/api/tasks/${taskId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ columnId: newColumnId, order: newOrder }),
      })
    },
    []
  )

  return { tasks, isLoading, error, createTask, updateTask, deleteTask, moveTask, setTasks }
}
