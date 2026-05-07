import type { Metadata } from "next"
import { Inter } from "next/font/google"
import { Sidebar } from "@/components/layout/Sidebar"
import "./globals.css"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "KanbanFlow | To-Do App",
  description: "A beautiful, agent-built Kanban board application.",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} flex h-screen overflow-hidden bg-slate-950 text-slate-300 selection:bg-indigo-500/30 antialiased`}>
        {/* Background ambient effects */}
        <div className="pointer-events-none fixed inset-0 z-[-1]">
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-[120px] opacity-50 mix-blend-screen" />
          <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-500/10 rounded-full blur-[120px] opacity-50 mix-blend-screen" />
        </div>

        <Sidebar />
        <main className="flex min-w-0 flex-1 flex-col">
          {children}
        </main>
      </body>
    </html>
  )
}
