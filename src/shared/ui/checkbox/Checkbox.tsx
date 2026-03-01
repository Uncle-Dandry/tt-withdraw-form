import { type ComponentProps, type ReactNode, useId } from 'react'

import { cn } from '../lib/cn'

// This component is based on shadcn/ui and trimmed down to fit the current project scope
export type CheckboxProps = Omit<ComponentProps<'input'>, 'type' | 'size'> & {
  label: ReactNode
  hint?: ReactNode
  error?: ReactNode
  containerClassName?: string
  labelClassName?: string
  messageClassName?: string
}

export function Checkbox({
  id,
  ref,
  label,
  hint,
  error,
  containerClassName,
  labelClassName,
  messageClassName,
  className,
  required,
  'aria-describedby': ariaDescribedBy,
  'aria-invalid': ariaInvalid,
  ...inputProps
}: CheckboxProps) {
  const hasError = error != null
  const generatedId = useId()
  const checkboxId = id ?? `checkbox-${generatedId}`
  const hintId = `${checkboxId}-hint`
  const errorId = `${checkboxId}-error`

  const describedBy = [
    ariaDescribedBy,
    hint ? hintId : undefined,
    hasError ? errorId : undefined,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div data-slot='field' data-invalid={hasError ? 'true' : undefined} className={cn('grid gap-1.5', containerClassName)}>
      <label
        className={cn('inline-flex cursor-pointer items-start gap-2.5 text-sm text-zinc-900', labelClassName)}
        htmlFor={checkboxId}
        data-slot='field-label'
      >
        <input
          ref={ref}
          id={checkboxId}
          type='checkbox'
          required={required}
          data-slot='checkbox'
          aria-invalid={ariaInvalid ?? (hasError ? true : undefined)}
          aria-describedby={describedBy || undefined}
          className={cn(
            'mt-0.5 size-4 shrink-0 rounded-sm border border-zinc-300 accent-zinc-900 shadow-sm outline-none transition',
            'focus-visible:ring-[3px] focus-visible:ring-zinc-500/20 disabled:pointer-events-none disabled:opacity-50',
            'aria-invalid:border-red-500 aria-invalid:ring-red-500/15',
            className,
          )}
          {...inputProps}
        />

        <span>
          {label}
          {required ? <span className='ml-1 text-red-600'>*</span> : null}
        </span>
      </label>

      {hint ? (
        <p id={hintId} data-slot='field-description' className={cn('text-xs text-zinc-500', messageClassName)}>
          {hint}
        </p>
      ) : null}

      {hasError ? (
        <p id={errorId} data-slot='field-error' className={cn('text-xs text-red-600', messageClassName)}>
          {error}
        </p>
      ) : null}
    </div>
  )
}
