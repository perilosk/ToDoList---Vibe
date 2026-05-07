import { Header } from "@/components/layout/Header"
import { BoardView } from "@/components/board/BoardView"
import { AvatarGroup } from "@/components/ui/Avatar"
import { readDB } from "@/lib/db"
import type { Board, User } from "@/types"
import { notFound } from "next/navigation"

interface BoardPageProps {
  params: Promise<{ id: string }>
}

export default async function BoardPage({ params }: BoardPageProps) {
  const { id } = await params
  const boards = await readDB<Board[]>("boards")
  const board = boards.find((b) => b.id === id)

  if (!board) {
    notFound()
  }

  // Fetch users for the header member list
  const allUsers = await readDB<User[]>("users")
  const members = board.memberIds.map(mid => allUsers.find(u => u.id === mid)).filter(Boolean) as User[]

  return (
    <>
      <Header board={board}>
        {members.length > 0 && (
          <>
            <AvatarGroup users={members} max={3} size="sm" />
            <div className="h-4 w-px bg-white/10 mx-1" />
          </>
        )}
        <button className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-white/10 hover:text-white transition-colors">
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h.01M12 12h.01M19 12h.01M6 12a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0z" />
          </svg>
        </button>
      </Header>

      <div className="flex-1 overflow-hidden p-6 relative">
        <BoardView board={board} />
      </div>
    </>
  )
}
