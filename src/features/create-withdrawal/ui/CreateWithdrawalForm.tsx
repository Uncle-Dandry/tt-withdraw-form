'use client'

import { Checkbox } from '@/shared/ui/checkbox'
import { TextInput } from '@/shared/ui/input'
import { NumberInput } from '@/shared/ui/number-input'

import { useCreateWithdrawalForm } from '../model/useCreateWithdrawalForm'

const withdrawalStatusClassName: Record<string, string> = {
  pending: 'border-amber-200 bg-amber-50 text-amber-800',
  approved: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  rejected: 'border-rose-200 bg-rose-50 text-rose-800',
}

export const CreateWithdrawalForm = () => {
  const {
    register,
    errors,
    submit,
    status,
    isSubmitDisabled,
    errorMessage,
    withdrawals,
  } = useCreateWithdrawalForm()

  const isLoading = status === 'loading'

  return (
    <div className='w-full space-y-6'>
      <section>
        <form
          className='space-y-5'
          noValidate
          onSubmit={submit}
        >
          <NumberInput
            required
            label='Amount (USDT)'
            placeholder='1,000.50'
            {...register('amount')}
            error={errors.amount?.message}
          />

          <TextInput
            required
            label='Destination (Wallet Address)'
            placeholder='0x...'
            autoComplete='off'
            {...register('destination')}
            error={errors.destination?.message}
          />

          <Checkbox
            label='I confirm this withdrawal request'
            {...register('confirm')}
            error={errors.confirm?.message}
          />

          {errorMessage ? (
            <p className='rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700'>
              {errorMessage}
            </p>
          ) : null}

          <button
            className='inline-flex h-11 w-full items-center justify-center rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-slate-400 sm:w-auto sm:min-w-36'
            type='submit'
            disabled={isSubmitDisabled}
          >
            {isLoading ? 'Submitting...' : 'Create Withdrawal'}
          </button>
        </form>
      </section>

      <section>
        {withdrawals.length > 0 && (
          <div className='rounded-2xl border border-slate-200/85 bg-white p-5 text-sm text-slate-700 shadow-[0_16px_45px_-30px_rgba(15,23,42,0.45)] sm:p-6'>
            <h2 className='mb-3 text-base font-semibold text-slate-900'>
              Recent Withdrawals (max 20)
            </h2>

            <div className='space-y-3'>
              {withdrawals.map((withdrawal) => (
                <div
                  className='pb-2 border-b border-slate-200/85'
                  key={withdrawal.id}
                >
                  <div className='mb-2 flex items-center justify-between gap-3'>
                    <p className='break-all text-xs text-slate-500'>
                      {withdrawal.id}
                    </p>

                    <span
                      className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold uppercase tracking-wide ${withdrawalStatusClassName[withdrawal.status] ?? 'border-slate-200 bg-slate-100 text-slate-700'}`}
                    >
                      {withdrawal.status}
                    </span>
                  </div>

                  <div className='grid gap-1.5'>
                    <p>
                      <span className='font-medium text-slate-900'>Amount:</span> {withdrawal.amount} {withdrawal.currency}
                    </p>

                    <p className='break-all'>
                      <span className='font-medium text-slate-900'>Destination:</span> {withdrawal.destination}
                    </p>

                    <p>
                      <span className='font-medium text-slate-900'>Created at:</span> {new Date(withdrawal.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
