import { NextRequest, NextResponse } from "next/server"
import { readDB, writeDB } from "@/lib/db"
import { generateId } from "@/lib/utils"
import type { Column, Board, CreateColumnPayload } from "@/types"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const boardId = searchParams.get("boardId")

    const columns = await readDB<Column[]>("columns")
    const filtered = columns
      .filter((c) => (boardId ? c.boardId === boardId : true))
      .sort((a, b) => a.order - b.order)

    return NextResponse.json(filtered)
  } catch {
    return NextResponse.json({ error: "Failed to fetch columns" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body: CreateColumnPayload = await request.json()

    if (!body.title || !body.boardId) {
      return NextResponse.json({ error: "Missing required fields: title, boardId" }, { status: 400 })
    }

    const columns = await readDB<Column[]>("columns")
    const boards = await readDB<Board[]>("boards")

    const boardIndex = boards.findIndex((b) => b.id === body.boardId)
    if (boardIndex === -1) {
      return NextResponse.json({ error: "Board not found" }, { status: 404 })
    }

    const boardColumns = columns.filter((c) => c.boardId === body.boardId)

    const newColumn: Column = {
      id: generateId("col"),
      title: body.title,
      boardId: body.boardId,
      color: body.color ?? "#94a3b8",
      order: boardColumns.length,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    // Update board's columnIds
    boards[boardIndex] = {
      ...boards[boardIndex],
      columnIds: [...boards[boardIndex].columnIds, newColumn.id],
      updatedAt: new Date().toISOString(),
    }

    await writeDB("columns", [...columns, newColumn])
    await writeDB("boards", boards)
    return NextResponse.json(newColumn, { status: 201 })
  } catch {
    return NextResponse.json({ error: "Failed to create column" }, { status: 500 })
  }
}
