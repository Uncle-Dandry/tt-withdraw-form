import { axiosApiRequest } from '@/shared/api/client'

import { WITHDRAWAL_CURRENCY } from '../model/constants'
import { type Withdrawal, WithdrawalStatus } from '../model/types'

interface WithdrawalApiDto {
  id: string
  amount: number
  destination: string
  currency: string
  status: string
  created_at: string
  updated_at: string
}

interface CreateWithdrawalApiBody {
  amount: number
  destination: string
  currency: string
  idempotency_key: string
}

export interface CreateWithdrawalPayload {
  amount: number
  destination: string
  idempotencyKey: string
  currency?: typeof WITHDRAWAL_CURRENCY
}

const WITHDRAWALS_API_PATH = '/v1/withdrawals'

const isWithdrawalStatus = (value: string): value is WithdrawalStatus => (
  value === WithdrawalStatus.PENDING ||
  value === WithdrawalStatus.APPROVED ||
  value === WithdrawalStatus.REJECTED
)

const mapWithdrawalDto = (dto: WithdrawalApiDto): Withdrawal => ({
  id: dto.id,
  amount: dto.amount,
  currency: dto.currency,
  destination: dto.destination,
  createdAt: dto.created_at,
  updatedAt: dto.updated_at,
  status: isWithdrawalStatus(dto.status) ? dto.status : WithdrawalStatus.PENDING,
})

export const createWithdrawal = async ({
  amount,
  destination,
  idempotencyKey,
  currency = WITHDRAWAL_CURRENCY,
}: CreateWithdrawalPayload) => {
  const data = await axiosApiRequest<WithdrawalApiDto, CreateWithdrawalApiBody>({
    url: WITHDRAWALS_API_PATH,
    method: 'POST',
    data: {
      amount,
      destination,
      currency,
      idempotency_key: idempotencyKey,
      // confirm probably doesn't need to be stored on the server
    },
  })

  return mapWithdrawalDto(data)
}

export const getWithdrawal = async (id: string) => {
  const data = await axiosApiRequest<WithdrawalApiDto>({
    url: `${WITHDRAWALS_API_PATH}/${id}`,
    method: 'GET',
  })

  return mapWithdrawalDto(data)
}
