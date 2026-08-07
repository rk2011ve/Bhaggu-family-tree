import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('react-d3-tree', () => ({ default: ({ data, renderCustomNodeElement }) => <div data-testid="tree">{data.name}<svg>{renderCustomNodeElement({ nodeDatum: data, toggleNode: vi.fn() })}</svg></div> }))
vi.mock('virtual:pwa-register', () => ({ registerSW: vi.fn() }))

import App from './App'

afterEach(cleanup)

describe('main journeys', () => {
  it('opens the local family tree without a login', () => {
    render(<App />)
    expect(screen.getByRole('heading', { name: /95 people, 7 generations/i })).toBeInTheDocument()
    expect(screen.getByTestId('tree')).toHaveTextContent('Bhaggu')
  })

  it('searches by branch and opens a person profile', async () => {
    render(<App />)
    await userEvent.click(screen.getAllByRole('button', { name: /search/i })[0])
    await userEvent.type(screen.getByLabelText('Search family'), 'Guddu')
    await userEvent.click(screen.getByRole('button', { name: /Rajesh/i }))
    expect(screen.getByRole('dialog', { name: /Rajesh profile/i })).toBeInTheDocument()
    expect(screen.getByText('Also known as Guddu')).toBeInTheDocument()
  })

  it('submits a change and lets an admin approve it', async () => {
    render(<App />)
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

  it('shows the data tools without authentication in local mode', async () => {
    render(<App />)
    await userEvent.click(screen.getAllByRole('button', { name: /data/i })[0])
    expect(screen.getByRole('heading', { name: /family data/i })).toBeInTheDocument()
  })
})
