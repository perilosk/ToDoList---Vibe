import { NextRequest, NextResponse } from "next/server"
import { readDB, writeDB } from "@/lib/db"
import { generateId } from "@/lib/utils"
import type { Board, CreateBoardPayload } from "@/types"

export async function GET() {
  try {
    const boards = await readDB<Board[]>("boards")
    return NextResponse.json(boards)
  } catch {
    return NextResponse.json({ error: "Failed to fetch boards" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body: CreateBoardPayload = await request.json()

    if (!body.title) {
      return NextResponse.json({ error: "Missing required field: title" }, { status: 400 })
    }

    const boards = await readDB<Board[]>("boards")

    const newBoard: Board = {
      id: generateId("board"),
      title: body.title,
      color: body.color ?? "#6366f1",
      columnIds: body.columnIds ?? [],
      memberIds: body.memberIds ?? [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    await writeDB("boards", [...boards, newBoard])
    return NextResponse.json(newBoard, { status: 201 })
  } catch {
    return NextResponse.json({ error: "Failed to create board" }, { status: 500 })
  }
}
