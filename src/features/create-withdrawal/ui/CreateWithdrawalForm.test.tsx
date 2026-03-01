import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { delay, http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'

import { renderWithProviders } from '@/tests/helpers/renderWithProviders'
import { server } from '@/tests/setup'

import { CreateWithdrawalForm } from './CreateWithdrawalForm'

const withdrawalsEndpoint = '*/v1/withdrawals'
const withdrawalByIdEndpoint = '*/v1/withdrawals/:id'

interface MakeWithdrawal {
  id: string
  amount: number
  destination: string
  currency: string
  status: 'pending' | 'approved' | 'rejected'
  created_at: string
  updated_at: string
}

const makeWithdrawal = (
  overrides: Partial<MakeWithdrawal> = {},
) => ({
  id: 'withdraw-1',
  amount: 1500.5,
  destination: '0xabc123',
  currency: 'USDT',
  status: 'pending' as const,
  created_at: '2026-03-01T10:00:00.000Z',
  updated_at: '2026-03-01T10:00:00.000Z',
  ...overrides,
})

const setup = () => {
  const user = userEvent.setup()
  renderWithProviders(<CreateWithdrawalForm />)

  const amountInput = screen.getByLabelText('Amount (USDT)', { exact: false })
  const destinationInput = screen.getByLabelText('Destination (Wallet Address)', { exact: false })
  const confirmCheckbox = screen.getByLabelText('I confirm this withdrawal request')
  const submitButton = screen.getByRole('button', { name: 'Create Withdrawal' })

  return {
    user,
    amountInput,
    destinationInput,
    confirmCheckbox,
    submitButton,
  }
}

type SetupContext = ReturnType<typeof setup>

const fillValidForm = async ({
  user,
  amountInput,
  destinationInput,
  confirmCheckbox,
}: SetupContext) => {
  await user.type(amountInput, '1500.50')
  await user.type(destinationInput, '0xabc123')
  await user.click(confirmCheckbox)
}

describe('CreateWithdrawalForm', () => {
  // 1 тест happy-path submit
  it('happy-path submit: creates withdrawal and shows status', async () => {
    server.use(
      http.post(withdrawalsEndpoint, async ({ request }) => {
        const body = (await request.json()) as {
          amount: number
          destination: string
          idempotency_key: unknown
        }

        expect(body.idempotency_key).toEqual(expect.any(String))
        expect((body.idempotency_key as string).trim().length).toBeGreaterThan(0)

        return HttpResponse.json(
          makeWithdrawal({
            id: 'withdraw-happy',
            amount: body.amount,
            destination: body.destination,
          }),
          { status: 201 },
        )
      }),

      http.get(withdrawalByIdEndpoint, ({ params }) => {
        const id = String(params.id ?? 'withdraw-happy')
        return HttpResponse.json(makeWithdrawal({ id }), { status: 200 })
      }),
    )

    const ctx = setup()
    const { user, submitButton } = ctx

    expect(submitButton).toBeDisabled()

    await fillValidForm(ctx)

    await waitFor(() => expect(submitButton).toBeEnabled())
    await user.click(submitButton)

    expect(await screen.findByTestId('withdrawals-history')).toBeInTheDocument()
    expect(await screen.findByText('0xabc123')).toBeInTheDocument()
    expect(screen.getByText('pending')).toBeInTheDocument()
  })

  // 2 тест ошибки API
  it('api error: shows readable text for 409', async () => {
    server.use(
      http.post(withdrawalsEndpoint, () =>
        HttpResponse.json(
          {
            code: 'IDEMPOTENCY_CONFLICT',
            message: 'Conflict',
          },
          { status: 409 },
        ),
      ),
    )

    const ctx = setup()

    await fillValidForm(ctx)
    await ctx.user.click(ctx.submitButton)

    expect(await screen.findByText('This withdrawal already submitted')).toBeInTheDocument()
    expect(screen.queryByTestId('withdrawals-history')).not.toBeInTheDocument()
  })

  // 3 тест защиты от двойного submit
  it('double-submit protection: sends only one POST while pending', async () => {
    let postCalls = 0

    server.use(
      http.post(withdrawalsEndpoint, async () => {
        postCalls += 1
        await delay(300)

        return HttpResponse.json(makeWithdrawal({ id: 'withdraw-double' }), { status: 201 })
      }),

      http.get(withdrawalByIdEndpoint, () =>
        HttpResponse.json(makeWithdrawal({ id: 'withdraw-double' }), { status: 200 }),
      ),
    )

    const ctx = setup()
    const { user, submitButton } = ctx

    await fillValidForm(ctx)

    await user.click(submitButton)
    await waitFor(() => expect(submitButton).toBeDisabled())
    await user.click(submitButton)

    await waitFor(() => expect(postCalls).toBe(1))
  })
})
