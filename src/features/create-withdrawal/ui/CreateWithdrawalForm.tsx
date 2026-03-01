'use client'

import { useCreateWithdrawalForm } from '../model/useCreateWithdrawalForm'
import { CreateWithdrawalFields } from './CreateWithdrawalFields'
import { WithdrawalHistory } from './WithdrawalsHistory'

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

  return (
    <div className='w-full space-y-6'>
      <CreateWithdrawalFields
        register={register}
        errors={errors}
        onSubmit={submit}
        isSubmitDisabled={isSubmitDisabled}
        isLoading={status === 'loading'}
        errorMessage={errorMessage}
      />

      {withdrawals.length > 0 && (
        <WithdrawalHistory withdrawals={withdrawals} />
      )}
    </div>
  )
}
