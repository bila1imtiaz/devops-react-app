// Pure helper functions for the task board. Kept separate from the UI so they
// can be unit-tested in isolation.

export function createTask(title, id = Date.now()) {
  const clean = String(title ?? '').trim()
  if (!clean) {
    throw new Error('Task title cannot be empty')
  }
  return { id, title: clean, done: false }
}

export function toggleTask(tasks, id) {
  return tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
}

export function removeTask(tasks, id) {
  return tasks.filter((t) => t.id !== id)
}

export function filterTasks(tasks, filter) {
  switch (filter) {
    case 'active':
      return tasks.filter((t) => !t.done)
    case 'done':
      return tasks.filter((t) => t.done)
    default:
      return tasks
  }
}

export function progress(tasks) {
  if (tasks.length === 0) return 0
  const done = tasks.filter((t) => t.done).length
  return Math.round((done / tasks.length) * 100)
}
