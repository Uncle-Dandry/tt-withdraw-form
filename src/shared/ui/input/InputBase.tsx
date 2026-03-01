import { type ComponentProps, type ReactNode, useId } from 'react'

import { cn } from '../lib/cn'

// This component is based on shadcn/ui and trimmed down to fit the current project scope
export type InputBaseProps = Omit<ComponentProps<'input'>, 'size'> & {
  label?: ReactNode
  hint?: ReactNode
  error?: ReactNode
  containerClassName?: string
  labelClassName?: string
  messageClassName?: string
}

export function InputBase({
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
}: InputBaseProps) {
  const hasError = error != null
  const generatedId = useId()
  const inputId = id ?? `input-${generatedId}`
  const hintId = `${inputId}-hint`
  const errorId = `${inputId}-error`

  const describedBy = [
    ariaDescribedBy,
    hint ? hintId : undefined,
    hasError ? errorId : undefined,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div
      className={cn('grid gap-1.5', containerClassName)}
      data-slot='field'
      data-invalid={hasError ? 'true' : undefined}
    >
      {label ? (
        <label
          className={cn('text-sm font-medium text-zinc-900', labelClassName)}
          htmlFor={inputId}
          data-slot='field-label'
        >
          {label}
          {required ? <span className='ml-1 text-red-600'>*</span> : null}
        </label>
      ) : null}

      <input
        ref={ref}
        id={inputId}
        required={required}
        data-slot='input'
        aria-invalid={ariaInvalid ?? (hasError ? true : undefined)}
        aria-describedby={describedBy || undefined}
        className={cn(
          'file:text-foreground placeholder:text-zinc-400 selection:bg-zinc-900 selection:text-white',
          'h-10 w-full min-w-0 rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900',
          'shadow-sm outline-none transition-[color,box-shadow,border-color] disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50',
          'focus-visible:border-zinc-500 focus-visible:ring-[3px] focus-visible:ring-zinc-500/20',
          'aria-invalid:border-red-500 aria-invalid:ring-[3px] aria-invalid:ring-red-500/15',
          className,
        )}
        {...inputProps}
      />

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
