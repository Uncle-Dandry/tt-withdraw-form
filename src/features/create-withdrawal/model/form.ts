import { z } from 'zod'

export const createWithdrawalFormSchema = z.object({
  amount: z
    .string()
    .trim()
    .min(1, 'Amount is required')
    .transform((value) => value.replaceAll(',', ''))
    .refine((value) => !Number.isNaN(Number(value)), 'Amount must be a valid number')
    .transform((value) => Number(value))
    .refine((value) => value > 0, 'Amount must be greater than 0'),
  destination: z
    .string()
    .trim()
    .min(1, 'Destination is required')
    .startsWith('0x', 'Wallet address must start with 0x'),
  confirm: z
    .boolean()
    .refine((value) => value, 'Please confirm the withdrawal'),
})

export interface CreateWithdrawalFormInput {
  amount: string
  destination: string
  confirm: boolean
}

export type CreateWithdrawalFormValues = z.output<typeof createWithdrawalFormSchema>

export const createWithdrawalDefaultValues: CreateWithdrawalFormInput = {
  amount: '',
  destination: '',
  confirm: false,
} as const
