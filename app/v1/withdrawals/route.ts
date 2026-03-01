import {
  createWithdrawal,
  getWithdrawalByIdempotencyKey,
  isSameWithdrawalPayload,
} from './store'

interface CreateWithdrawalBody {
  amount?: unknown
  destination?: unknown
  currency?: unknown
  idempotency_key?: unknown
}

interface ParsedCreateWithdrawalBody {
  amount: number
  destination: string
  currency: 'USDT'
  idempotency_key: string
}

const parseCreateWithdrawalBody = (
  body: CreateWithdrawalBody,
): ParsedCreateWithdrawalBody | null => {
  if (typeof body.amount !== 'number' || !Number.isFinite(body.amount) || body.amount <= 0) {
    return null
  }

  if (typeof body.destination !== 'string' || body.destination.trim().length === 0) {
    return null
  }

  if (
    typeof body.idempotency_key !== 'string' ||
    body.idempotency_key.trim().length === 0
  ) {
    return null
  }

  const currency = body.currency ?? 'USDT' // temp as USDT

  if (currency !== 'USDT') return null

  return {
    amount: body.amount,
    destination: body.destination.trim(),
    currency,
    idempotency_key: body.idempotency_key,
  }
}

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  let body: CreateWithdrawalBody

  try {
    body = (await request.json()) as CreateWithdrawalBody
  } catch {
    return Response.json(
      {
        code: 'INVALID_JSON',
        message: 'Request body must be valid JSON',
      },
      { status: 400 },
    )
  }

  const parsedBody = parseCreateWithdrawalBody(body)

  if (!parsedBody) {
    return Response.json(
      {
        code: 'VALIDATION_ERROR',
        message: 'Invalid withdrawal payload',
      },
      { status: 400 },
    )
  }

  const existingWithdrawal = getWithdrawalByIdempotencyKey(parsedBody.idempotency_key)

  if (existingWithdrawal) {
    const hasSamePayload = isSameWithdrawalPayload(existingWithdrawal, {
      amount: parsedBody.amount,
      destination: parsedBody.destination,
      currency: parsedBody.currency,
    })

    if (!hasSamePayload) {
      return Response.json(
        {
          code: 'IDEMPOTENCY_CONFLICT',
          message:
            'A withdrawal with this idempotency key already exists with different data',
        },
        { status: 409 },
      )
    }

    return Response.json(existingWithdrawal, { status: 200 })
  }

  const createdWithdrawal = createWithdrawal(parsedBody)

  return Response.json(createdWithdrawal, { status: 201 })
}
