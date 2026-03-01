import { getWithdrawalById } from '../store'

interface RouteContext {
  params: Promise<{ id: string }>
}

export const dynamic = 'force-dynamic'

export async function GET(_request: Request, context: RouteContext) {
  const { id } = await context.params
  const withdrawal = getWithdrawalById(id)

  if (!withdrawal) {
    return Response.json(
      {
        code: 'NOT_FOUND',
        message: 'Withdrawal not found',
      },
      { status: 404 },
    )
  }

  return Response.json(withdrawal, { status: 200 })
}
