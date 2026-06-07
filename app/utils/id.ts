// Lightweight id generator for mock data and locally created entries.
// Replace with server-provided ids once the repository is backed by a real DB.
export function createId(prefix = 'id'): string {
  const random = Math.random().toString(36).slice(2, 10)
  return `${prefix}_${Date.now().toString(36)}_${random}`
}
