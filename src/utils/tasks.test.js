import { describe, it, expect } from 'vitest'
import { createTask, toggleTask, removeTask, filterTasks, progress } from './tasks'

const sample = [
  { id: 1, title: 'Install Docker', done: true },
  { id: 2, title: 'Write Dockerfile', done: false },
  { id: 3, title: 'Configure Jenkins', done: false },
]

describe('createTask', () => {
  it('creates a trimmed, not-done task', () => {
    expect(createTask('  Push image  ', 7)).toEqual({ id: 7, title: 'Push image', done: false })
  })

  it('rejects empty titles', () => {
    expect(() => createTask('   ')).toThrow('Task title cannot be empty')
    expect(() => createTask(undefined)).toThrow()
  })
})

describe('toggleTask', () => {
  it('flips only the matching task', () => {
    const result = toggleTask(sample, 2)
    expect(result.find((t) => t.id === 2).done).toBe(true)
    expect(result.find((t) => t.id === 1).done).toBe(true)
    expect(sample.find((t) => t.id === 2).done).toBe(false) // immutable
  })
})

describe('removeTask', () => {
  it('removes the task with the given id', () => {
    expect(removeTask(sample, 1).map((t) => t.id)).toEqual([2, 3])
  })
})

describe('filterTasks', () => {
  it('filters active, done and all', () => {
    expect(filterTasks(sample, 'active')).toHaveLength(2)
    expect(filterTasks(sample, 'done')).toHaveLength(1)
    expect(filterTasks(sample, 'all')).toHaveLength(3)
  })
})

describe('progress', () => {
  it('returns 0 for an empty list', () => {
    expect(progress([])).toBe(0)
  })

  it('returns the rounded percentage of done tasks', () => {
    expect(progress(sample)).toBe(33)
  })
})
