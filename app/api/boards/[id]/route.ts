import { NextRequest, NextResponse } from "next/server"
import { readDB, writeDB } from "@/lib/db"
import type { Board, Column, Task } from "@/types"

interface RouteParams {
  params: Promise<{ id: string }>
}

export async function GET(_request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params
    const boards = await readDB<Board[]>("boards")
    const board = boards.find((b) => b.id === id)
    if (!board) {
      return NextResponse.json({ error: "Board not found" }, { status: 404 })
    }
    return NextResponse.json(board)
  } catch {
    return NextResponse.json({ error: "Failed to fetch board" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params
    const body = await request.json()
    const boards = await readDB<Board[]>("boards")
    const index = boards.findIndex((b) => b.id === id)
    if (index === -1) {
      return NextResponse.json({ error: "Board not found" }, { status: 404 })
    }
    const updated: Board = {
      ...boards[index],
      ...body,
      id,
      updatedAt: new Date().toISOString(),
    }
    boards[index] = updated
    await writeDB("boards", boards)
    return NextResponse.json(updated)
  } catch {
    return NextResponse.json({ error: "Failed to update board" }, { status: 500 })
  }
}

export async function DELETE(_request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params
    const boards = await readDB<Board[]>("boards")
    const exists = boards.some((b) => b.id === id)
    if (!exists) {
      return NextResponse.json({ error: "Board not found" }, { status: 404 })
    }

    // Referential integrity: delete columns and tasks
    const columns = await readDB<Column[]>("columns")
    const tasks = await readDB<Task[]>("tasks")

    await writeDB("boards", boards.filter((b) => b.id !== id))
    await writeDB("columns", columns.filter((c) => c.boardId !== id))
    await writeDB("tasks", tasks.filter((t) => t.boardId !== id))

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: "Failed to delete board" }, { status: 500 })
  }
}
