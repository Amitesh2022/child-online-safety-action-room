// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import App from './App'

describe('child online safety action room', () => {
  it('loads safety actions from the Java API', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [{ id: 1, title: 'Addictive feed design review', owner: 'Youth Digital Wellbeing Team', status: 'Review', priority: 'High' }],
    }))
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    render(<QueryClientProvider client={client}><MemoryRouter><App /></MemoryRouter></QueryClientProvider>)
    expect(await screen.findByText('Addictive feed design review')).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Child Online Safety Action Room' })).toBeTruthy()
  })
})
