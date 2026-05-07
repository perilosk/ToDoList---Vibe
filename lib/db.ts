import fs from "fs/promises"
import path from "path"

function getFilePath(resource: string): string {
  return path.join(process.cwd(), "data", `${resource}.json`)
}

export async function readDB<T>(resource: string): Promise<T> {
  try {
    const filePath = getFilePath(resource)
    const content = await fs.readFile(filePath, "utf-8")
    return JSON.parse(content) as T
  } catch (err: unknown) {
    // Return empty array for missing files (fresh setup)
    if (typeof err === "object" && err !== null && "code" in err && (err as NodeJS.ErrnoException).code === "ENOENT") {
      return [] as unknown as T
    }
    throw err
  }
}

export async function writeDB<T>(resource: string, data: T): Promise<void> {
  const filePath = getFilePath(resource)
  // Ensure data directory exists
  await fs.mkdir(path.dirname(filePath), { recursive: true })
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), "utf-8")
}
