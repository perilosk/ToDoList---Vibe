"use client"

import { useState, useCallback } from "react"
import {
  DndContext,
  closestCenter,
  DragEndEvent,
  DragOverEvent,
  DragStartEvent,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core"
import { arrayMove } from "@dnd-kit/sortable"
import { Column } from "@/components/column/Column"
import { AddColumnButton } from "@/components/column/AddColumnButton"
import { TaskCard } from "@/components/task/TaskCard"
import { TaskDetailModal } from "@/components/task/TaskDetailModal"
import { useColumns } from "@/hooks/useColumns"
import { useTasks } from "@/hooks/useTasks"
import { useUsers } from "@/hooks/useUsers"
import type { Task, Board } from "@/types"

interface BoardViewProps {
  board: Board
}

export function BoardView({ board }: BoardViewProps) {
  const { columns, createColumn, deleteColumn } = useColumns(board.id)
  const { tasks, setTasks, createTask, updateTask, deleteTask } = useTasks(board.id)
  const { users } = useUsers()

  const [activeTask, setActiveTask] = useState<Task | null>(null)
  const [selectedTask, setSelectedTask] = useState<Task | null>(null)
  const [isDetailOpen, setIsDetailOpen] = useState(false)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  )

  function handleDragStart(event: DragStartEvent) {
    const task = tasks.find((t) => t.id === event.active.id)
    setActiveTask(task ?? null)
  }

  function handleDragOver(event: DragOverEvent) {
    const { active, over } = event
    if (!over) return

    const activeId = active.id as string
    const overId = over.id as string

    if (activeId === overId) return

    const activeTask = tasks.find((t) => t.id === activeId)
    if (!activeTask) return

    // Check if dragging over a column (not a task)
    const overIsColumn = columns.some((c) => c.id === overId)

    if (overIsColumn && activeTask.columnId !== overId) {
      // Move task to new column at the end
      setTasks((prev) => {
        const tasksInNewColumn = prev.filter((t) => t.columnId === overId)
        return prev.map((t) =>
          t.id === activeId
            ? { ...t, columnId: overId, order: tasksInNewColumn.length }
            : t
        )
      })
    }
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    setActiveTask(null)

    if (!over) return

    const activeId = active.id as string
    const overId = over.id as string

    if (activeId === overId) return

    const activeTask = tasks.find((t) => t.id === activeId)
    const overTask = tasks.find((t) => t.id === overId)
    const overColumn = columns.find((c) => c.id === overId)

    if (!activeTask) return

    if (overColumn) {
      // Dropped on a column — move to end
      const newOrder = tasks.filter((t) => t.columnId === overColumn.id && t.id !== activeId).length
      fetch(`/api/tasks/${activeId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ columnId: overColumn.id, order: newOrder }),
      })
      return
    }

    if (overTask) {
      const sameColumn = activeTask.columnId === overTask.columnId

      if (sameColumn) {
        // Reorder within the same column
        setTasks((prev) => {
          const columnTasks = prev
            .filter((t) => t.columnId === activeTask.columnId)
            .sort((a, b) => a.order - b.order)

          const oldIndex = columnTasks.findIndex((t) => t.id === activeId)
          const newIndex = columnTasks.findIndex((t) => t.id === overId)

          const reordered = arrayMove(columnTasks, oldIndex, newIndex).map((t, i) => ({
            ...t,
            order: i,
          }))

          const otherTasks = prev.filter((t) => t.columnId !== activeTask.columnId)
          return [...otherTasks, ...reordered]
        })

        // Persist reorder
        const columnTasks = tasks
          .filter((t) => t.columnId === activeTask.columnId)
          .sort((a, b) => a.order - b.order)
        const oldIndex = columnTasks.findIndex((t) => t.id === activeId)
        const newIndex = columnTasks.findIndex((t) => t.id === overId)
        const reordered = arrayMove(columnTasks, oldIndex, newIndex)

        reordered.forEach((task, i) => {
          fetch(`/api/tasks/${task.id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ order: i }),
          })
        })
      } else {
        // Move to a different column at the over task's position
        const newColumnId = overTask.columnId
        const newOrder = overTask.order

        setTasks((prev) => {
          // Remove from old column
          const withoutActive = prev.filter((t) => t.id !== activeId)
          // Re-index old column
          const oldColTasks = withoutActive
            .filter((t) => t.columnId === activeTask.columnId)
            .sort((a, b) => a.order - b.order)
            .map((t, i) => ({ ...t, order: i }))
          // Insert into new column
          const newColTasks = withoutActive
            .filter((t) => t.columnId === newColumnId)
            .sort((a, b) => a.order - b.order)
          newColTasks.splice(newOrder, 0, { ...activeTask, columnId: newColumnId })
          const reindexedNew = newColTasks.map((t, i) => ({ ...t, order: i }))
          const others = withoutActive.filter(
            (t) => t.columnId !== activeTask.columnId && t.columnId !== newColumnId
          )
          return [...others, ...oldColTasks, ...reindexedNew]
        })

        fetch(`/api/tasks/${activeId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ columnId: newColumnId, order: newOrder }),
        })
      }
    }
  }

  function handleTaskOpen(task: Task) {
    setSelectedTask(task)
    setIsDetailOpen(true)
  }

  const handleTaskUpdate = useCallback(
    async (id: string, data: Parameters<typeof updateTask>[1]) => {
      const updated = await updateTask(id, data)
      // Keep selectedTask in sync
      setSelectedTask((prev) => (prev?.id === id ? updated : prev))
      return updated
    },
    [updateTask]
  )

  const handleTaskDelete = useCallback(
    async (id: string) => {
      await deleteTask(id)
      setIsDetailOpen(false)
      setSelectedTask(null)
    },
    [deleteTask]
  )

  // Keep selectedTask in sync with tasks state
  const liveSelectedTask = selectedTask
    ? (tasks.find((t) => t.id === selectedTask.id) ?? selectedTask)
    : null

  return (
    <>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <div className="flex gap-4 overflow-x-auto pb-6 h-full items-start">
          {columns.map((column) => {
            const columnTasks = tasks
              .filter((t) => t.columnId === column.id)
              .sort((a, b) => a.order - b.order)

            return (
              <Column
                key={column.id}
                column={column}
                tasks={columnTasks}
                users={users}
                onTaskOpen={handleTaskOpen}
                onCreateTask={createTask}
                onDeleteColumn={deleteColumn}
              />
            )
          })}

          <AddColumnButton boardId={board.id} onAdd={createColumn} />
        </div>

        <DragOverlay>
          {activeTask && (
            <div className="rotate-2 scale-105">
              <TaskCard task={activeTask} users={users} onOpen={() => {}} />
            </div>
          )}
        </DragOverlay>
      </DndContext>

      <TaskDetailModal
        task={liveSelectedTask}
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        users={users}
        onUpdate={handleTaskUpdate}
        onDelete={handleTaskDelete}
      />
    </>
  )
}
