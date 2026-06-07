// Single place that decides which repository implementation is active.
// Swap `InMemoryRepository` for an API/DB-backed implementation here and the
// rest of the app keeps working unchanged.

import type { DiaryRepository } from './types'
import { InMemoryRepository } from './inMemory'

let repository: DiaryRepository | null = null

export function useRepository(): DiaryRepository {
  if (!repository) {
    repository = new InMemoryRepository()
  }
  return repository
}

export type { DiaryRepository, DiarySnapshot } from './types'
