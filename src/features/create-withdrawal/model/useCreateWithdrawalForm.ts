import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery } from '@tanstack/react-query'
import {
  type BaseSyntheticEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { useForm } from 'react-hook-form'

import {
  createWithdrawal,
  getWithdrawal,
  type Withdrawal,
  WITHDRAWAL_CURRENCY,
} from '@/entities/withdrawal'
import { isAxiosApiError, shouldRetryAxiosRequest } from '@/shared/api/client'

import {
  createWithdrawalDefaultValues,
  type CreateWithdrawalFormInput,
  createWithdrawalFormSchema,
  type CreateWithdrawalFormValues,
} from './form'
import { persistLastWithdrawalId, readPersistedWithdrawalId } from './persistence'

type CreateWithdrawalUiStatus = 'idle' | 'loading' | 'success' | 'error'

const retryCount = 3
const maxStoredWithdrawals = 20

const mapErrorMessage = (error: unknown) => {
  if (isAxiosApiError(error)) {
    if (error.status === 409) return 'This withdrawal already submitted'
    // если бэк еще и отдает details со стабильными ошибками для прода, а не только технические, то тут можно было бы на них опираться
    if (error.isNetworkError) return 'Network error, please try again'
  }

  return 'Failed to submit withdrawal'
}

// для просмотра истории выводов без бэка
const upsertWithdrawal = (
  currentMap: Map<string, Withdrawal>,
  nextWithdrawal: Withdrawal,
) => {
  const nextEntries: Array<[string, Withdrawal]> = [[
    nextWithdrawal.id,
    nextWithdrawal,
  ]]

  for (const [id, withdrawal] of currentMap.entries()) {
    if (id === nextWithdrawal.id) {
      continue
    }

    if (nextEntries.length >= maxStoredWithdrawals) {
      break
    }

    nextEntries.push([id, withdrawal])
  }

  return new Map(nextEntries)
}

const useCreateWithdrawalMutation = () => useMutation({
  mutationFn: createWithdrawal,
  retry: (count, error) => count < retryCount && shouldRetryAxiosRequest(error),
})

const useGetWithdrawalQuery = (withdrawalId?: string) => useQuery({
  queryKey: ['withdrawal', withdrawalId],
  queryFn: () => getWithdrawal(withdrawalId as string),
  enabled: Boolean(withdrawalId),
  retry: (count, error) => count < retryCount && shouldRetryAxiosRequest(error),
})

export const useCreateWithdrawalForm = () => {
  const submitLockRef = useRef(false)

  const [withdrawalsById, setWithdrawalsById] = useState<Map<string, Withdrawal>>(
    () => new Map(),
  )

  const [activeWithdrawalId, setActiveWithdrawalId] = useState<string | null>(null)

  useEffect(() => {
    const persistedId = readPersistedWithdrawalId()
    if (!persistedId) return

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setActiveWithdrawalId((previousId) => // ок, обращение к внешнему api под капотом
      previousId === persistedId ? previousId : persistedId,
    )
  }, [])

  const appendWithdrawal = useCallback((withdrawal: Withdrawal) => {
    setWithdrawalsById((previousMap) => upsertWithdrawal(previousMap, withdrawal))
  }, [])

  const {
    register,
    handleSubmit,
    reset,
    formState,
  } = useForm<CreateWithdrawalFormInput, unknown, CreateWithdrawalFormValues>({
    mode: 'onChange',
    defaultValues: createWithdrawalDefaultValues,
    resolver: zodResolver(createWithdrawalFormSchema),
  })

  const createWithdrawalMutation = useCreateWithdrawalMutation()
  const withdrawalQuery = useGetWithdrawalQuery(activeWithdrawalId ?? undefined)

  const submit = useCallback((event?: BaseSyntheticEvent) => {
    if (createWithdrawalMutation.isPending || submitLockRef.current) {
      return
    }

    submitLockRef.current = true

    const runSubmit = handleSubmit(
      (values) => {
        createWithdrawalMutation.mutate(
          {
            amount: values.amount,
            destination: values.destination,
            currency: WITHDRAWAL_CURRENCY,
            idempotencyKey: crypto.randomUUID(),
          },
          {
            onSuccess: (createdWithdrawal) => {
              appendWithdrawal(createdWithdrawal)
              setActiveWithdrawalId(createdWithdrawal.id)
              persistLastWithdrawalId(createdWithdrawal.id)
              reset(createWithdrawalDefaultValues)
            },
            onSettled: () => {
              submitLockRef.current = false
            },
          },
        )
      },
      () => {
        submitLockRef.current = false
      },
    )

    return runSubmit(event)
  }, [
    appendWithdrawal,
    createWithdrawalMutation,
    handleSubmit,
    reset,
    setActiveWithdrawalId,
  ])

  const withdrawals = useMemo(() => {
    if (!withdrawalQuery.data) return Array.from(withdrawalsById.values())
    return Array.from(upsertWithdrawal(withdrawalsById, withdrawalQuery.data).values())
  }, [withdrawalsById, withdrawalQuery.data])

  const latestWithdrawal = withdrawals[0] ?? null
  const rawError = createWithdrawalMutation.error ?? withdrawalQuery.error ?? null

  const errorMessage = useMemo(
    () => (rawError ? mapErrorMessage(rawError) : null),
    [rawError],
  )

  const status = useMemo<CreateWithdrawalUiStatus>(() => {
    if (createWithdrawalMutation.isPending || withdrawalQuery.isFetching) return 'loading'
    if (errorMessage) return 'error'
    if (latestWithdrawal) return 'success'

    return 'idle'
  }, [
    createWithdrawalMutation.isPending,
    withdrawalQuery.isFetching,
    errorMessage,
    latestWithdrawal,
  ])

  const isSubmitDisabled = useMemo(
    () => !formState.isValid || status === 'loading',
    [formState.isValid, status],
  )

  return {
    register,
    errors: formState.errors,
    submit,
    status,
    isSubmitDisabled,
    errorMessage,
    withdrawals,
  }
}
