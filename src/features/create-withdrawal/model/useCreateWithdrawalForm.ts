import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQuery } from "@tanstack/react-query"
import { useForm } from "react-hook-form"

import { createWithdrawal, getWithdrawal, WITHDRAWAL_CURRENCY } from "@/entities/withdrawal"
import { isAxiosApiError, shouldRetryAxiosRequest } from "@/shared/api/client"

import {
  createWithdrawalDefaultValues,
  CreateWithdrawalFormInput,
  createWithdrawalFormSchema,
  type CreateWithdrawalFormValues
} from "./form"

type CreateWithdrawalUiStatus = 'idle' | 'loading' | 'success' | 'error'

const retryCount = 3

const mapErrorMessage = (error: unknown) => {
  if (isAxiosApiError(error)) {
    if (error.status === 409) return 'This withdrawal already submitted'
    // если бэк еще и отдает details со стабильными ошибками для прода, а не только технические, то тут можно было бы на них опираться
    if (error.isNetworkError) return 'Network error, please try again'
  }

  return 'Failed to submit withdrawal'
}

const useCreateWithdrawalMutation = () => useMutation({
  mutationFn: createWithdrawal,
  retry: (count, error) => count < retryCount && shouldRetryAxiosRequest(error)
})

const useGetWithdrawalQuery = (withdrawalId?: string) => useQuery({
  queryKey: ['withdrawal', withdrawalId],
  queryFn: () => getWithdrawal(withdrawalId as string),
  enabled: Boolean(withdrawalId),
  retry: (count, error) => count < retryCount && shouldRetryAxiosRequest(error),
})

export const useCreateWithdrawalForm = () => {
  const createWithdrawalMutation = useCreateWithdrawalMutation()
  const createdWithdrawalId = createWithdrawalMutation.data?.id
  const withdrawalQuery = useGetWithdrawalQuery(createdWithdrawalId)

  const {
    register,
    handleSubmit,
    formState
  } = useForm<CreateWithdrawalFormInput, unknown, CreateWithdrawalFormValues>({
    mode: "onChange",
    defaultValues: createWithdrawalDefaultValues,
    resolver: zodResolver(createWithdrawalFormSchema),
  })

  const submit = handleSubmit((values) => {
    if (createWithdrawalMutation.isPending) return

    createWithdrawalMutation.mutate({
      amount: values.amount,
      destination: values.destination,
      currency: WITHDRAWAL_CURRENCY,
      idempotencyKey: crypto.randomUUID()
    })
  })

  const withdrawal = withdrawalQuery.data ?? createWithdrawalMutation.data ?? null
  const rawError = createWithdrawalMutation.error ?? withdrawalQuery.error ?? null
  const errorMessage = rawError ? mapErrorMessage(rawError) : null

  const status: CreateWithdrawalUiStatus =
    createWithdrawalMutation.isPending || withdrawalQuery.isFetching
      ? 'loading'
      : errorMessage
        ? 'error'
        : withdrawal
          ? 'success'
          : 'idle' // beauty

  const isSubmitDisabled = !formState.isValid || status === 'loading'

  return {
    register,
    errors: formState.errors,
    submit,
    status,
    isSubmitDisabled,
    errorMessage,
    withdrawal,
  }
}
