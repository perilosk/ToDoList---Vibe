"use client"

import { useState, useEffect } from "react"
import type { User } from "@/types"

interface UseUsersReturn {
  users: User[]
  isLoading: boolean
  error: string | null
  getUserById: (id: string) => User | undefined
}

export function useUsers(): UseUsersReturn {
  const [users, setUsers] = useState<User[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    async function fetchUsers() {
      try {
        setIsLoading(true)
        const res = await fetch("/api/users", { signal: controller.signal })
        if (!res.ok) throw new Error("Failed to fetch users")
        const data: User[] = await res.json()
        setUsers(data)
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setError(err instanceof Error ? err.message : "Unknown error")
        }
      } finally {
        setIsLoading(false)
      }
    }

    fetchUsers()
    return () => controller.abort()
  }, [])

  function getUserById(id: string): User | undefined {
    return users.find((u) => u.id === id)
  }

  return { users, isLoading, error, getUserById }
}
