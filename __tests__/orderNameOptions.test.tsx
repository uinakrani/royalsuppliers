import { fireEvent, render, screen } from '@testing-library/react'
import SelectList from '@/components/SelectList'
import { getOrderNameOptions } from '@/lib/orderNameOptions'

describe('order name options', () => {
  const now = new Date(2026, 5, 15, 12)
  const orders = [
    { date: '2026-02-01', partyName: 'Old Party', siteName: 'Old Site' },
    { date: '2026-04-15', partyName: 'Boundary Party', siteName: 'Site B' },
    { date: '2026-06-10', partyName: 'Recent Party', siteName: 'Site A' },
    { date: '2026-05-01', partyName: 'Recent Party', siteName: 'Site B' },
    { date: 'invalid', partyName: 'Unknown Date', siteName: 'Old Site' },
  ]

  it('sorts by latest order and hides names outside two months by default', () => {
    expect(getOrderNameOptions(orders, 'partyName', now)).toEqual({
      all: ['Recent Party', 'Boundary Party', 'Old Party', 'Unknown Date'],
      recent: ['Recent Party', 'Boundary Party'],
    })
    expect(getOrderNameOptions(orders, 'siteName', now).recent).toEqual(['Site A', 'Site B'])
    expect(getOrderNameOptions([], 'partyName', now, [' Legacy Party '])).toEqual({
      all: ['Legacy Party'], recent: [],
    })
  })

  it('searches older names and restores the recent list when cleared', () => {
    render(<SelectList options={['Recent Party', 'Old Party']} defaultOptions={['Recent Party']}
      value="" onChange={jest.fn()} onClose={jest.fn()} inline />)
    expect(screen.queryByRole('button', { name: 'Old Party' })).toBeNull()
    const search = screen.getByPlaceholderText('Search...')
    fireEvent.change(search, { target: { value: 'old' } })
    expect(screen.getByRole('button', { name: 'Old Party' })).toBeTruthy()
    fireEvent.change(search, { target: { value: '' } })
    expect(screen.queryByRole('button', { name: 'Old Party' })).toBeNull()
    expect(screen.getByRole('button', { name: 'Recent Party' })).toBeTruthy()
  })
})
