interface PersistedLastWithdrawal {
  id: string;
  savedAt: number;
}

const LAST_WITHDRAWAL_KEY = 'withdraw:last'
const LAST_WITHDRAWAL_TTL_MS = 5 * 60 * 1000 // 5 minutes

export const readPersistedWithdrawalId = () => {
  if (typeof window === 'undefined') return null

  try {
    const raw = localStorage.getItem(LAST_WITHDRAWAL_KEY)

    if (!raw) return null

    const parsed = JSON.parse(raw) as PersistedLastWithdrawal

    if (!parsed?.id || typeof parsed.savedAt !== 'number') {
      localStorage.removeItem(LAST_WITHDRAWAL_KEY)
      return null
    }

    if (Date.now() - parsed.savedAt > LAST_WITHDRAWAL_TTL_MS) {
      localStorage.removeItem(LAST_WITHDRAWAL_KEY)
      return null
    }

    return parsed.id
  } catch {
    localStorage.removeItem(LAST_WITHDRAWAL_KEY)
    return null
  }
}

export const persistLastWithdrawalId = (id: string) => {
  if (typeof window === 'undefined') return

  localStorage.setItem(
    LAST_WITHDRAWAL_KEY,
    JSON.stringify({ id, savedAt: Date.now() }),
  )
}
