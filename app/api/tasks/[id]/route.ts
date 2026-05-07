import { NextRequest, NextResponse } from "next/server"
import { readDB, writeDB } from "@/lib/db"
import type { Task, UpdateTaskPayload } from "@/types"

interface RouteParams {
  params: Promise<{ id: string }>
}

export async function GET(_request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params
    const tasks = await readDB<Task[]>("tasks")
    const task = tasks.find((t) => t.id === id)
    if (!task) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 })
    }
    return NextResponse.json(task)
  } catch {
    return NextResponse.json({ error: "Failed to fetch task" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params
    const body: UpdateTaskPayload = await request.json()
    const tasks = await readDB<Task[]>("tasks")
    const index = tasks.findIndex((t) => t.id === id)
    if (index === -1) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 })
    }
    tasks[index] = {
      ...tasks[index],
      ...body,
      id,
      updatedAt: new Date().toISOString(),
    }
    await writeDB("tasks", tasks)
    return NextResponse.json(tasks[index])
  } catch {
    return NextResponse.json({ error: "Failed to update task" }, { status: 500 })
  }
}

export async function DELETE(_request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params
    const tasks = await readDB<Task[]>("tasks")
    const task = tasks.find((t) => t.id === id)
    if (!task) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 })
    }

    const remaining = tasks.filter((t) => t.id !== id)
    // Re-index order for sibling tasks
    const reindexed = remaining
      .filter((t) => t.columnId === task.columnId)
      .sort((a, b) => a.order - b.order)
      .map((t, i) => ({ ...t, order: i }))
    const others = remaining.filter((t) => t.columnId !== task.columnId)

    await writeDB("tasks", [...others, ...reindexed])
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: "Failed to delete task" }, { status: 500 })
  }
}
