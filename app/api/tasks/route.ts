import { NextRequest, NextResponse } from "next/server"
import { readDB, writeDB } from "@/lib/db"
import { generateId } from "@/lib/utils"
import type { Task, CreateTaskPayload } from "@/types"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const boardId = searchParams.get("boardId")
    const columnId = searchParams.get("columnId")

    const tasks = await readDB<Task[]>("tasks")
    const filtered = tasks
      .filter((t) => (boardId ? t.boardId === boardId : true))
      .filter((t) => (columnId ? t.columnId === columnId : true))
      .sort((a, b) => a.order - b.order)

    return NextResponse.json(filtered)
  } catch {
    return NextResponse.json({ error: "Failed to fetch tasks" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body: CreateTaskPayload = await request.json()

    if (!body.title || !body.boardId || !body.columnId) {
      return NextResponse.json({ error: "Missing required fields: title, boardId, columnId" }, { status: 400 })
    }

    const tasks = await readDB<Task[]>("tasks")
    const columnTasks = tasks.filter((t) => t.columnId === body.columnId)

    const newTask: Task = {
      id: generateId("task"),
      title: body.title,
      description: body.description ?? "",
      boardId: body.boardId,
      columnId: body.columnId,
      order: columnTasks.length,
      priority: body.priority ?? "medium",
      labels: body.labels ?? [],
      assigneeIds: body.assigneeIds ?? [],
      dueDate: body.dueDate ?? null,
      checklistItems: body.checklistItems ?? [],
      attachments: body.attachments ?? [],
      comments: body.comments ?? [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    await writeDB("tasks", [...tasks, newTask])
    return NextResponse.json(newTask, { status: 201 })
  } catch {
    return NextResponse.json({ error: "Failed to create task" }, { status: 500 })
  }
}
