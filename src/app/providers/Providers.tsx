import { ReactNode } from 'react'

import { AppQueryClientProvider } from './QueryClientProvider'

export const Providers = ({ children }: { children: ReactNode }) => (
  <AppQueryClientProvider>
    {children}
  </AppQueryClientProvider>
)
