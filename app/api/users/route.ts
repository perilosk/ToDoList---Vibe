import { NextResponse } from "next/server"
import { readDB } from "@/lib/db"
import type { User } from "@/types"

export async function GET() {
  try {
    const users = await readDB<User[]>("users")
    return NextResponse.json(users)
  } catch {
    return NextResponse.json({ error: "Failed to fetch users" }, { status: 500 })
  }
}
