type WithdrawalStatus = 'pending' | 'approved' | 'rejected'

interface WithdrawalRecord {
  id: string
  amount: number
  destination: string
  currency: 'USDT'
  status: WithdrawalStatus
  created_at: string
  updated_at: string
}

interface CreateWithdrawalInput {
  amount: number
  destination: string
  currency: 'USDT'
  idempotency_key: string
}

const withdrawalsById = new Map<string, WithdrawalRecord>()
const withdrawalIdByIdempotencyKey = new Map<string, string>()

export const createWithdrawal = ({
  amount,
  destination,
  currency,
  idempotency_key,
}: CreateWithdrawalInput) => {
  const now = new Date().toISOString()

  const record: WithdrawalRecord = {
    id: crypto.randomUUID(),
    amount,
    destination,
    currency,
    status: 'pending',
    created_at: now,
    updated_at: now,
  }

  withdrawalsById.set(record.id, record)
  withdrawalIdByIdempotencyKey.set(idempotency_key, record.id)

  return record
}

export const getWithdrawalById = (id: string) => {
  const record = withdrawalsById.get(id)

  if (!record) return null

  return record
}

export const getWithdrawalByIdempotencyKey = (idempotencyKey: string) => {
  const id = withdrawalIdByIdempotencyKey.get(idempotencyKey)

  if (!id) return null

  return getWithdrawalById(id)
}

export const isSameWithdrawalPayload = (
  record: WithdrawalRecord,
  payload: Omit<CreateWithdrawalInput, 'idempotency_key'>,
) => (
  record.amount === payload.amount &&
  record.destination === payload.destination &&
  record.currency === payload.currency
)
