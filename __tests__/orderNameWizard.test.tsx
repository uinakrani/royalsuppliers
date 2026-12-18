import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { format, subMonths } from 'date-fns'
import OrderFormWizard from '@/components/OrderFormWizard'
import { orderService } from '@/lib/orderService'
import { Order } from '@/types/order'

jest.mock('@/lib/orderService', () => ({
  orderService: {
    getUniquePartyNames: jest.fn(),
    getUniqueSiteNames: jest.fn(),
    getUniqueTruckOwners: jest.fn(),
    getUniqueSuppliers: jest.fn(),
    getAllOrders: jest.fn(),
  },
  isOrderPaid: jest.fn(() => false),
}))
jest.mock('@/lib/ledgerService', () => ({ ledgerService: {} }))

const makeOrder = (partyName: string, siteName: string, monthsAgo: number): Order => ({
  id: partyName,
  date: format(subMonths(new Date(), monthsAgo), 'yyyy-MM-dd'),
  partyName, siteName, material: 'Bodeli', weight: 10, rate: 50, total: 500,
  truckOwner: 'Owner', truckNo: 'Truck', supplier: 'Supplier', originalWeight: 10,
  originalRate: 40, originalTotal: 400, additionalCost: 0, profit: 100,
})

describe('order wizard name selection', () => {
  const orders = [makeOrder('Old Party', 'Old Site', 3), makeOrder('New Party', 'New Site', 0)]

  beforeEach(() => {
    jest.mocked(orderService.getUniquePartyNames).mockResolvedValue(['Old Party', 'New Party'])
    jest.mocked(orderService.getUniqueSiteNames).mockResolvedValue(['Old Site', 'New Site'])
    jest.mocked(orderService.getUniqueTruckOwners).mockResolvedValue(['Owner'])
    jest.mocked(orderService.getUniqueSuppliers).mockResolvedValue(['Supplier'])
    jest.mocked(orderService.getAllOrders).mockResolvedValue(orders)
  })

  it.each(['create', 'edit'])('shows recent names and searches history in %s mode', async (mode) => {
    render(<OrderFormWizard order={mode === 'edit' ? orders[0] : undefined}
      onClose={jest.fn()} onSave={jest.fn()} />)
    fireEvent.click(screen.getByTitle('Party Name'))
    await waitFor(() => expect(screen.getByRole('button', { name: 'New Party' })).toBeTruthy())
    expect(screen.queryByRole('button', { name: 'Old Party' })).toBeNull()
    fireEvent.change(screen.getByPlaceholderText('Search...'), { target: { value: 'old' } })
    expect(screen.getByText('Old Party', { selector: 'span' })).toBeTruthy()
    fireEvent.click(screen.getByTitle('Site Name'))
    await waitFor(() => expect(screen.getByRole('button', { name: 'New Site' })).toBeTruthy())
    expect(screen.queryByRole('button', { name: 'Old Site' })).toBeNull()
    fireEvent.change(screen.getByPlaceholderText('Search...'), { target: { value: 'old' } })
    expect(screen.getByText('Old Site', { selector: 'span' })).toBeTruthy()
  })
})
