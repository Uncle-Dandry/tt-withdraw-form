'use client'

import { type BaseSyntheticEvent,memo } from 'react'
import type { FieldErrors, UseFormRegister } from 'react-hook-form'

import { Checkbox } from '@/shared/ui/checkbox'
import { TextInput } from '@/shared/ui/input'
import { NumberInput } from '@/shared/ui/number-input'

import type { CreateWithdrawalFormInput } from '../model/form'

interface CreateWithdrawalFieldsProps {
  register: UseFormRegister<CreateWithdrawalFormInput>
  errors: FieldErrors<CreateWithdrawalFormInput>
  isSubmitDisabled: boolean
  isLoading: boolean
  errorMessage: string | null
  onSubmit: (event?: BaseSyntheticEvent) => void | Promise<void>
}

export const CreateWithdrawalFieldsComponent = ({
  register,
  errors,
  isSubmitDisabled,
  isLoading,
  errorMessage,
  onSubmit,
}: CreateWithdrawalFieldsProps) => (
  <section>
    <form className='space-y-5' noValidate onSubmit={onSubmit}>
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
        className='inline-flex h-11 w-full items-center justify-center rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white transition hover:bg-teal-800 cursor-pointer disabled:cursor-not-allowed disabled:bg-slate-400 sm:w-auto sm:min-w-36'
        type='submit'
        disabled={isSubmitDisabled}
      >
        {isLoading ? 'Submitting...' : 'Create Withdrawal'}
      </button>
    </form>
  </section>
)

export const CreateWithdrawalFields = memo(CreateWithdrawalFieldsComponent)
