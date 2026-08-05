import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('react-d3-tree', () => ({ default: ({ data, renderCustomNodeElement }) => <div data-testid="tree">{data.name}<svg>{renderCustomNodeElement({ nodeDatum: data, toggleNode: vi.fn() })}</svg></div> }))
vi.mock('virtual:pwa-register', () => ({ registerSW: vi.fn() }))

import App from './App'

afterEach(cleanup)

async function login(code = 'FAMILY2026') {
  await userEvent.type(screen.getByLabelText('Family invitation code'), code)
  await userEvent.click(screen.getByLabelText('Continue'))
}

describe('main journeys', () => {
  it('logs in with an invitation code and shows the tree', async () => {
    render(<App />)
    await login()
    expect(screen.getByRole('heading', { name: /11 people/i })).toBeInTheDocument()
    expect(screen.getByTestId('tree')).toHaveTextContent('Youssef Rahman')
  })

  it('searches by branch and opens a person profile', async () => {
    render(<App />)
    await login()
    await userEvent.click(screen.getAllByRole('button', { name: /search/i })[0])
    await userEvent.type(screen.getByLabelText('Search family'), 'Mariam')
    await userEvent.click(screen.getByRole('button', { name: /Mariam Rahman/i }))
    expect(screen.getByRole('dialog', { name: /Mariam Rahman profile/i })).toBeInTheDocument()
    expect(screen.getByText('Runs the annual family reunion.')).toBeInTheDocument()
  })

  it('submits a change and lets an admin approve it', async () => {
    render(<App />)
    await login('ADMIN2026')
    expect(screen.getAllByRole('button', { name: /review/i }).length).toBeGreaterThan(0)
    await userEvent.click(screen.getAllByRole('button', { name: /^add$/i })[0])
    await userEvent.type(screen.getByLabelText(/Full name/), 'Hana Rahman')
    await userEvent.type(screen.getByLabelText(/Family branch/), 'Mariam')
    await userEvent.click(screen.getByRole('button', { name: /submit for approval/i }))
    await waitFor(() => expect(screen.getByText(/change submitted/i)).toBeInTheDocument())
    await userEvent.click(screen.getAllByRole('button', { name: /review/i })[0])
    expect(await screen.findByText('Hana Rahman')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: /approve/i }))
    expect(screen.getByText(/everything is up to date/i)).toBeInTheDocument()
  })

  it('rejects an invalid invitation code', async () => {
    render(<App />)
    await login('WRONG')
    expect(await screen.findByText(/not recognized/i)).toBeInTheDocument()
  })
})
