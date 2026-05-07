// ─── Primitive enums ────────────────────────────────────────────────────────
export type Priority = "low" | "medium" | "high" | "urgent"

// ─── Sub-document types ──────────────────────────────────────────────────────
export interface ChecklistItem {
  id: string
  text: string
  isCompleted: boolean
}

export interface Attachment {
  id: string
  name: string
  url: string
  uploadedAt: string
}

export interface Comment {
  id: string
  taskId: string
  userId: string
  text: string
  createdAt: string
}

// ─── Core domain types ───────────────────────────────────────────────────────
export interface User {
  id: string
  name: string
  email: string
  avatarColor: string
}

export interface Board {
  id: string
  title: string
  color: string
  columnIds: string[]
  memberIds: string[]
  createdAt: string
  updatedAt: string
}

export interface Column {
  id: string
  title: string
  boardId: string
  color: string
  order: number
  createdAt: string
  updatedAt: string
}

export interface Task {
  id: string
  title: string
  description: string
  boardId: string
  columnId: string
  order: number
  priority: Priority
  labels: string[]
  assigneeIds: string[]
  dueDate: string | null
  checklistItems: ChecklistItem[]
  attachments: Attachment[]
  comments: Comment[]
  createdAt: string
  updatedAt: string
}

// ─── API payload types ───────────────────────────────────────────────────────
export type CreateTaskPayload = Omit<Task, "id" | "createdAt" | "updatedAt" | "checklistItems" | "attachments" | "comments"> & {
  checklistItems?: ChecklistItem[]
  attachments?: Attachment[]
  comments?: Comment[]
}

export type UpdateTaskPayload = Partial<Omit<Task, "id" | "createdAt">> & {
  updatedAt?: string
}

export type CreateBoardPayload = Omit<Board, "id" | "createdAt" | "updatedAt" | "columnIds" | "memberIds"> & {
  columnIds?: string[]
  memberIds?: string[]
}

export type CreateColumnPayload = Omit<Column, "id" | "createdAt" | "updatedAt">
