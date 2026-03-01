import { memo } from 'react'

const withdrawalStatusClassName: Record<string, string> = {
  pending: 'border-amber-200 bg-amber-50 text-amber-800',
  approved: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  rejected: 'border-rose-200 bg-rose-50 text-rose-800',
}

interface WithdrawalHistoryItemProps {
  id: string;
  status: string;
  amount: number;
  currency: string;
  destination: string;
  createdAt: string;
}

const WithdrawalHistoryItemComponent = ({
  id,
  status,
  amount,
  currency,
  destination,
  createdAt
}: WithdrawalHistoryItemProps) => (
  <div
    className='pb-2 border-b border-slate-200/85'
    key={id}
  >
    <div className='mb-2 flex items-center justify-between gap-3'>
      <p className='break-all text-xs text-slate-500'>
        {id}
      </p>

      <span
        className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold uppercase tracking-wide ${withdrawalStatusClassName[status] ?? 'border-slate-200 bg-slate-100 text-slate-700'}`}
      >
        {status}
      </span>
    </div>

    <div className='grid gap-1.5'>
      <p>
        <span className='font-medium text-slate-900'>Amount:</span> {amount.toLocaleString()} {currency}
      </p>

      <p className='break-all'>
        <span className='font-medium text-slate-900'>Destination:</span> {destination}
      </p>

      <p>
        <span className='font-medium text-slate-900'>Created at:</span> {new Date(createdAt).toLocaleString()}
      </p>
    </div>
  </div>
)

export const WithdrawalHistoryItem = memo(WithdrawalHistoryItemComponent)
