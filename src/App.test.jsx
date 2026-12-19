import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'

describe('<App />', () => {
  it('renders the heading and initial tasks', () => {
    render(<App />)
    expect(screen.getByRole('heading', { name: /devops task board/i })).toBeInTheDocument()
    expect(screen.getAllByRole('listitem')).toHaveLength(3)
    expect(screen.getByTestId('progress')).toHaveTextContent('33% complete')
  })

  it('adds a new task', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.type(screen.getByLabelText(/new task/i), 'Write report')
    await user.click(screen.getByRole('button', { name: 'Add' }))
    expect(screen.getByText('Write report')).toBeInTheDocument()
    expect(screen.getAllByRole('listitem')).toHaveLength(4)
  })

  it('shows an error for an empty task', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: 'Add' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Task title cannot be empty')
  })

  it('toggles, filters and deletes tasks', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByLabelText('Automate with Jenkins'))
    expect(screen.getByTestId('progress')).toHaveTextContent('67% complete')

    await user.click(screen.getByRole('button', { name: 'done' }))
    expect(screen.getAllByRole('listitem')).toHaveLength(2)

    await user.click(screen.getByRole('button', { name: 'active' }))
    expect(screen.getAllByRole('listitem')).toHaveLength(1)

    await user.click(screen.getByRole('button', { name: 'all' }))
    await user.click(screen.getByRole('button', { name: 'Delete Install Docker on Linux' }))
    expect(screen.getAllByRole('listitem')).toHaveLength(2)
  })
})
