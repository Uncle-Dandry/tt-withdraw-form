import type { ChangeEvent } from 'react'

import { InputBase, type InputBaseProps } from '../input/InputBase'

// This component is based on shadcn/ui and trimmed down to fit the current project scope
export type NumberInputProps = Omit<InputBaseProps, 'type' | 'inputMode'> & {
  onValueChange?: (value: number | null, event: ChangeEvent<HTMLInputElement>) => void
}

const formatAmount = (value: string) => {
  const sanitizedValue = value.replaceAll(',', '').replace(/[^\d.]/g, '')

  if (!sanitizedValue) {
    return { formattedValue: '', numericValue: null }
  }

  const [rawIntegerPart, ...rawDecimalParts] = sanitizedValue.split('.')
  const hasDecimalPoint = sanitizedValue.includes('.')

  const normalizedIntegerPart = (rawIntegerPart || '0').replace(/^0+(?=\d)/, '')
  const groupedIntegerPart = normalizedIntegerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  const decimalPart = rawDecimalParts.join('').slice(0, 6)

  const formattedValue = hasDecimalPoint
    ? `${groupedIntegerPart}.${decimalPart}`
    : groupedIntegerPart

  const numericCandidate = `${normalizedIntegerPart}${
    hasDecimalPoint ? `.${decimalPart}` : ''
  }`
  const parsedNumericValue = Number(numericCandidate)
  const numericValue = Number.isFinite(parsedNumericValue) ? parsedNumericValue : null

  return { formattedValue, numericValue }
}

export function NumberInput({ onChange, onValueChange, ...props }: NumberInputProps) {
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { formattedValue, numericValue } = formatAmount(event.target.value)

    event.target.value = formattedValue

    if (onValueChange) {
      onValueChange(numericValue, event)
    }

    onChange?.(event)
  }

  return <InputBase type='text' inputMode='decimal' onChange={handleChange} {...props} />
}
