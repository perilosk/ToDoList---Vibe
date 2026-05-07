import { NextRequest, NextResponse } from "next/server"
import { readDB, writeDB } from "@/lib/db"
import type { Column, Board, Task } from "@/types"

interface RouteParams {
  params: Promise<{ id: string }>
}

export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params
    const body = await request.json()
    const columns = await readDB<Column[]>("columns")
    const index = columns.findIndex((c) => c.id === id)
    if (index === -1) {
      return NextResponse.json({ error: "Column not found" }, { status: 404 })
    }
    columns[index] = {
      ...columns[index],
      ...body,
      id,
      updatedAt: new Date().toISOString(),
    }
    await writeDB("columns", columns)
    return NextResponse.json(columns[index])
  } catch {
    return NextResponse.json({ error: "Failed to update column" }, { status: 500 })
  }
}

export async function DELETE(_request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params
    const columns = await readDB<Column[]>("columns")
    const column = columns.find((c) => c.id === id)
    if (!column) {
      return NextResponse.json({ error: "Column not found" }, { status: 404 })
    }

    const tasks = await readDB<Task[]>("tasks")
    const boards = await readDB<Board[]>("boards")

    // Remove column, remove its tasks, update board columnIds
    const remaining = columns.filter((c) => c.id !== id)
    // Re-index order for sibling columns
    const reindexed = remaining
      .filter((c) => c.boardId === column.boardId)
      .sort((a, b) => a.order - b.order)
      .map((c, i) => ({ ...c, order: i }))
    const otherColumns = remaining.filter((c) => c.boardId !== column.boardId)

    const boardIndex = boards.findIndex((b) => b.id === column.boardId)
    if (boardIndex !== -1) {
      boards[boardIndex] = {
        ...boards[boardIndex],
        columnIds: boards[boardIndex].columnIds.filter((cid) => cid !== id),
        updatedAt: new Date().toISOString(),
      }
    }

    await writeDB("columns", [...otherColumns, ...reindexed])
    await writeDB("tasks", tasks.filter((t) => t.columnId !== id))
    await writeDB("boards", boards)

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: "Failed to delete column" }, { status: 500 })
  }
}
