import { memo } from 'react'

import { type Withdrawal } from '@/entities/withdrawal'

import { WithdrawalHistoryItem } from './WithdrawalHistoryItem'

interface WithdrawalHistoryProps {
  withdrawals: Withdrawal[]
}

const WithdrawalHistoryComponent = ({ withdrawals }: WithdrawalHistoryProps) => (
  <section data-testid='withdrawals-history'>
    <h2 className='mb-3 text-base font-semibold text-slate-900'>
      Recent Withdrawals (max 20)
    </h2>

    <div className='space-y-3'>
      {withdrawals.map((withdrawal) => (
        <WithdrawalHistoryItem
          key={withdrawal.id}
          id={withdrawal.id}
          status={withdrawal.status}
          destination={withdrawal.destination}
          amount={withdrawal.amount}
          currency={withdrawal.currency}
          createdAt={withdrawal.createdAt}
        />
      ))}
    </div>
  </section>
)

export const WithdrawalHistory = memo(WithdrawalHistoryComponent)
