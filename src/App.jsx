import { useState } from 'react'
import { createTask, toggleTask, removeTask, filterTasks, progress } from './utils/tasks'
import './App.css'

const INITIAL_TASKS = [
  { id: 1, title: 'Install Docker on Linux', done: true },
  { id: 2, title: 'Build & push frontend image', done: false },
  { id: 3, title: 'Automate with Jenkins', done: false },
]

// Injected at build time by the Dockerfile / Jenkins (BUILD_NUMBER)
const APP_VERSION = import.meta.env.VITE_APP_VERSION || 'dev'

function App() {
  const [tasks, setTasks] = useState(INITIAL_TASKS)
  const [title, setTitle] = useState('')
  const [filter, setFilter] = useState('all')
  const [error, setError] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    try {
      setTasks([...tasks, createTask(title)])
      setTitle('')
      setError('')
    } catch (err) {
      setError(err.message)
    }
  }

  const visible = filterTasks(tasks, filter)
  const pct = progress(tasks)

  return (
    <main className="board">
      <header>
        <h1>DevOps Task Board</h1>
        <p className="subtitle">
          React + Docker + Jenkins CI/CD React + Docker + Jenkins CI/CD &middot; buildmiddot; auto-deployed by Jenkins React + Docker + Jenkins CI/CD &middot; buildmiddot; build <span data-testid="version">{APP_VERSION}</span>
        </p>
      </header>

      <section className="progress" aria-label="progress">
        <div className="bar">
          <div className="fill" style={{ width: `${pct}%` }} />
        </div>
        <span data-testid="progress">{pct}% complete</span>
      </section>

      <form onSubmit={handleSubmit} className="add">
        <input
          aria-label="New task"
          placeholder="Add a task…"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <button type="submit">Add</button>
      </form>
      {error && <p role="alert" className="error">{error}</p>}

      <nav className="filters">
        {['all', 'active', 'done'].map((f) => (
          <button
            key={f}
            className={filter === f ? 'active' : ''}
            aria-pressed={filter === f}
            onClick={() => setFilter(f)}
          >
            {f}
          </button>
        ))}
      </nav>

      <ul className="tasks">
        {visible.map((t) => (
          <li key={t.id} className={t.done ? 'done' : ''}>
            <label>
              <input type="checkbox" checked={t.done} onChange={() => setTasks(toggleTask(tasks, t.id))} />
              {t.title}
            </label>
            <button aria-label={`Delete ${t.title}`} onClick={() => setTasks(removeTask(tasks, t.id))}>
              ✕
            </button>
          </li>
        ))}
      </ul>
    </main>
  )
}

export default App
