import { InputBase, type InputBaseProps } from './InputBase'

// This component is based on shadcn/ui and trimmed down to fit the current project scope
type TextInputType = 'text' | 'email' | 'password' | 'search' | 'tel' | 'url'

export type TextInputProps = Omit<InputBaseProps, 'type'> & {
  type?: TextInputType
}

export function TextInput({ type = 'text', ...props }: TextInputProps) {
  return <InputBase type={type} {...props} />
}
